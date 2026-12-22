import {randomUUID} from 'node:crypto';import mongoose from 'mongoose';import {getDomainModel} from '../models/DomainRecord.js';import OperationalAlert from '../models/OperationalAlert.js';

// Defaults: below 70% warns, below 50% is critical. Each company can change both in Settings.
export const DEFAULT_THRESHOLDS={warning:70,critical:50};
export function parseThresholds(rows=[]){
  const value=name=>Number(rows.find(r=>r.name===name)?.value??NaN);
  const warning=value('healthWarning'),critical=value('healthCritical');
  return critical>0&&critical<warning&&warning<=100?{warning,critical}:DEFAULT_THRESHOLDS;
}
async function thresholdsFor(companyId){
  if(mongoose.connection.readyState!==1)return DEFAULT_THRESHOLDS;
  return parseThresholds(await getDomainModel('settings').find({companyId,scope:'alert-thresholds',deletedAt:null}).sort({updatedAt:-1}).lean());
}
export function healthAlertFor(reading,limits=DEFAULT_THRESHOLDS){
  const health=Number(reading.systemHealth);
  if(!Number.isFinite(health)||health>=limits.warning)return null;
  const severity=health<limits.critical?'critical':'warning';
  return {severity,title:severity==='critical'?'Critical inverter health':'Low inverter health',description:`${reading.siteId} · ${reading.inverterId} reported ${health}% system health (warning threshold: ${limits.warning}%).`};
}

export async function syncHealthAlert(reading){
  const device={companyId:reading.companyId,branchId:reading.branchId,siteId:reading.siteId,inverterId:reading.inverterId,kind:'low_system_health'};
  const now=reading.recordedAt||new Date();
  const rule=healthAlertFor(reading,await thresholdsFor(reading.companyId));
  if(!rule){await OperationalAlert.updateOne({...device,active:true},{$set:{active:false,status:'resolved',resolvedAt:now,resolutionNote:'Automatically resolved after a healthy telemetry reading.'}});return null;}
  const existing=await OperationalAlert.findOneAndUpdate({...device,active:true},{$set:{severity:rule.severity,title:rule.title,description:rule.description,lastSeenAt:now},$inc:{occurrences:1}},{new:true});
  if(existing)return existing;
  try{return await OperationalAlert.create({...device,dedupeKey:randomUUID(),severity:rule.severity,title:rule.title,description:rule.description,status:'open',active:true,firstSeenAt:now,lastSeenAt:now,occurrences:1});}
  catch(error){if(error?.code!==11000)throw error;return OperationalAlert.findOneAndUpdate({...device,active:true},{$set:{severity:rule.severity,title:rule.title,description:rule.description,lastSeenAt:now},$inc:{occurrences:1}},{new:true});}
}
