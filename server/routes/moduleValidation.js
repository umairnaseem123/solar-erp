import {z} from 'zod';
const text=(max=200)=>z.string().trim().min(1).max(max);
const optionalText=(max=200)=>z.string().trim().max(max).optional().or(z.literal(''));
const status=optionalText(50);
export const moduleSchemas={
 companies:z.object({name:text(),registration:optionalText(100),email:z.string().email().max(180).optional().or(z.literal('')),phone:optionalText(40),status}),
 branches:z.object({name:text(),company:optionalText(),city:text(100),manager:optionalText(100),status}),
 shops:z.object({name:text(),company:text(),branch:text(),manager:optionalText(),status}),
 employees:z.object({name:text(100),email:z.string().email().max(180),role:z.enum(['Owner','Manager','Finance','Technician','Operator','owner','manager','finance','tech','operator']),branch:optionalText(),status}),
 customers:z.object({name:text(),email:z.string().email().max(180),phone:text(40),city:text(100),type:text(50)}),
 inventory:z.object({name:text(),sku:text(80),category:text(100),quantity:z.coerce.number().int().min(0).max(100000000),price:z.coerce.number().min(0).max(100000000000),status}),
 sales:z.object({name:text(80),customer:text(),date:text(40),amount:z.coerce.number().min(0).max(100000000000),status}),
 purchases:z.object({name:text(80),supplier:text(),date:text(40),amount:z.coerce.number().min(0).max(100000000000),status}),
 projects:z.object({name:text(),customer:text(),capacity:text(80),date:text(40),status}),
 installations:z.object({name:text(80),customer:text(),site:text(),lead:text(100),status}),
 maintenance:z.object({name:text(80),customer:text(),issue:text(),priority:z.enum(['Low','Normal','High','Critical']),status}),
 billing:z.object({name:text(80),customer:text(),date:text(40),due:text(40),total:z.coerce.number().min(0).max(100000000000),status}),
 payments:z.object({name:text(80),party:text(),date:text(40),method:text(60),amount:z.coerce.number().min(0).max(100000000000),status}),
 quotations:z.object({name:text(80),customer:text(),date:text(40),amount:z.coerce.number().min(0).max(100000000000),status}),
 suppliers:z.object({name:text(),email:z.string().email().max(180),phone:text(40),city:text(100),category:text(100),status}),
 plans:z.object({name:text(),project:text(),type:z.enum(['Milestone','Task','Equipment']),resource:text(),quantity:z.coerce.number().int().min(1).max(1000000),date:text(40),status}),
 analytics:z.object({name:text(),metric:text(100),period:text(80),status}),
 reports:z.object({name:text(),category:text(80),format:z.enum(['PDF','CSV','XLSX','pdf','csv','xlsx']),lastRun:text(40),status}),
 settings:z.object({name:text(),value:text(500),scope:text(100),owner:text(100),status})
};
export function parseModuleData(moduleKey,input){const schema=moduleSchemas[moduleKey];if(!schema)throw Object.assign(new Error('No write schema is defined for this module'),{status:400});return schema.parse(input)}
