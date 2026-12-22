import {randomUUID} from 'node:crypto';import OperationalAlert from '../models/OperationalAlert.js';

// Default fleet rule: system health below 70% warns; below 50% is critical.
export function healthAlertFor(reading){
  const health=Number(reading.systemHealth);
  if(!Number.isFinite(health)||health>=70)return null;
  const severity=health<50?'critical':'warning';
  return {severity,title:severity==='critical'?'Critical inverter health':'Low inverter health',description:`${reading.siteId} · ${reading.inverterId} reported ${health}% system health (warning threshold: 70%).`};
}

export async function syncHealthAlert(reading){
  const device={companyId:reading.companyId,branchId:reading.branchId,siteId:reading.siteId,inverterId:reading.inverterId,kind:'low_system_health'};
  const now=reading.recordedAt||new Date();
  const rule=healthAlertFor(reading);
  if(!rule){await OperationalAlert.updateOne({...device,active:true},{$set:{active:false,status:'resolved',resolvedAt:now,resolutionNote:'Automatically resolved after a healthy telemetry reading.'}});return null;}
  const existing=await OperationalAlert.findOneAndUpdate({...device,active:true},{$set:{severity:rule.severity,title:rule.title,description:rule.description,lastSeenAt:now},$inc:{occurrences:1}},{new:true});
  if(existing)return existing;
  try{return await OperationalAlert.create({...device,dedupeKey:randomUUID(),severity:rule.severity,title:rule.title,description:rule.description,status:'open',active:true,firstSeenAt:now,lastSeenAt:now,occurrences:1});}
  catch(error){if(error?.code!==11000)throw error;return OperationalAlert.findOneAndUpdate({...device,active:true},{$set:{severity:rule.severity,title:rule.title,description:rule.description,lastSeenAt:now},$inc:{occurrences:1}},{new:true});}
}
