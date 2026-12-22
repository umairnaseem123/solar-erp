import mongoose from 'mongoose';
const common={companyId:{type:mongoose.Schema.Types.ObjectId,ref:'Company',required:true,index:true},branchId:{type:mongoose.Schema.Types.ObjectId,ref:'Branch',default:null,index:true},createdBy:{type:mongoose.Schema.Types.ObjectId,ref:'User',default:null},updatedBy:{type:mongoose.Schema.Types.ObjectId,ref:'User',default:null},deletedAt:{type:Date,default:null}};
const string=(required=false,options={})=>({type:String,trim:true,...options,...(required?{required:true}:{})});const date=(required=false)=>({type:Date,...(required?{required:true}:{})});const number=(required=false,min=0)=>({type:Number,min,...(required?{required:true}:{})});
export const domainFields={
 shops:{name:string(true,{maxlength:200}),company:string(true),branch:string(true),manager:string(),status:string()},
 employees:{name:string(true,{maxlength:100}),email:string(true,{lowercase:true,match:/^[^\s@]+@[^\s@]+\.[^\s@]+$/}),role:string(true),branch:string(),status:string()},
 customers:{name:string(true),email:string(true,{lowercase:true,match:/^[^\s@]+@[^\s@]+\.[^\s@]+$/}),phone:string(true),city:string(true),type:string(true)},
 inventory:{name:string(true),sku:string(true,{maxlength:80}),category:string(true),quantity:number(true),price:number(true),status:string()},
 sales:{name:string(true,{maxlength:80}),customer:string(true),date:date(true),amount:number(true),status:string()},
 purchases:{name:string(true,{maxlength:80}),supplier:string(true),date:date(true),amount:number(true),status:string()},
 projects:{name:string(true),customer:string(true),capacity:string(true),date:date(true),status:string()},
 installations:{name:string(true,{maxlength:80}),customer:string(true),site:string(true),lead:string(true),status:string()},
 maintenance:{name:string(true,{maxlength:80}),customer:string(true),issue:string(true),priority:{type:String,enum:['Low','Normal','High','Critical'],required:true},status:string()},
 billing:{name:string(true,{maxlength:80}),customer:string(true),date:date(true),due:date(true),total:number(true),status:string()},
 payments:{name:string(true,{maxlength:80}),party:string(true),date:date(true),method:string(true),amount:number(true),status:string()},
 quotations:{name:string(true,{maxlength:80}),customer:string(true),date:date(true),amount:number(true),status:string()},
 suppliers:{name:string(true),email:string(true,{lowercase:true}),phone:string(true),city:string(true),category:string(true),status:string()},
 plans:{name:string(true),project:string(true),type:string(true),resource:string(true),quantity:number(true),date:date(true),status:string()},
 analytics:{name:string(true),metric:string(true),period:string(true),status:string()},
 reports:{name:string(true),category:string(true),format:string(true),lastRun:date(true),status:string()},
 settings:{name:string(true),value:string(true,{maxlength:500}),scope:string(true),owner:string(true),status:string()}
};
const modelCache=new Map();
export function getDomainModel(moduleKey){if(!domainFields[moduleKey])throw new Error(`No domain model for module: ${moduleKey}`);if(modelCache.has(moduleKey))return modelCache.get(moduleKey);const schema=new mongoose.Schema({...common,...domainFields[moduleKey]},{timestamps:true,strict:true,collection:`erp_${moduleKey}`});schema.index({companyId:1,branchId:1,createdAt:-1});schema.index({companyId:1,deletedAt:1});if(domainFields[moduleKey].name)schema.index({companyId:1,name:1});const modelName=`ERP_${moduleKey}`;const Model=mongoose.models[modelName]||mongoose.model(modelName,schema);modelCache.set(moduleKey,Model);return Model}
export function serializeDomain(doc,moduleKey){const raw=doc.toObject?doc.toObject():doc;const out={id:String(raw._id)};for(const key of Object.keys(domainFields[moduleKey])){const value=raw[key];out[key]=value instanceof Date?value.toISOString().slice(0,10):value??''}out._createdAt=raw.createdAt;out._updatedAt=raw.updatedAt;return out}
