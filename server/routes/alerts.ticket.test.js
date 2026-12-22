import test from 'node:test';import assert from 'node:assert/strict';import express from 'express';import OperationalAlert from '../models/OperationalAlert.js';import AuditEvent from '../models/AuditEvent.js';import {getDomainModel} from '../models/DomainRecord.js';import alertRoutes from './alerts.js';

test('an active alert creates one branch-scoped maintenance ticket',async t=>{
  const id='64b000000000000000000abc',alert={id,companyId:'c1',branchId:'b1',siteId:'KHI-DEMO-01',inverterId:'INV-02',severity:'critical',title:'Critical inverter health',ticket:''};
  const writes=[],queries=[];
  t.mock.method(OperationalAlert,'findOne',async q=>{queries.push(q);return alert});
  t.mock.method(OperationalAlert,'updateOne',async(q,u)=>{Object.assign(alert,u.$set)});
  t.mock.method(getDomainModel('maintenance'),'updateOne',async(q,u)=>{writes.push({...q,...u.$setOnInsert})});
  t.mock.method(AuditEvent,'create',async e=>e);
  const app=express();app.use((req,res,next)=>{req.user={_id:'u1',role:'tech',companyId:'c1',branchId:'b1'};next()});app.use(alertRoutes);
  const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));t.after(()=>server.close());
  const post=()=>fetch(`http://127.0.0.1:${server.address().port}/${id}/ticket`,{method:'POST'});
  assert.equal((await post()).status,201);assert.equal((await post()).status,200);
  assert.equal(writes.length,1);assert.equal(writes[0].priority,'Critical');assert.equal(writes[0].branchId,'b1');assert.equal(queries[0].branchId,'b1');
});
