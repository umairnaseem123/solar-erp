import {Router} from 'express';
import {getDomainModel} from '../models/DomainRecord.js';
import {allow} from '../middleware/auth.js';
const router=Router();
// Names only, so technicians can pick a customer without opening the Customers module.
router.get('/customers',allow('owner','manager','finance','tech','operator'),async(req,res,next)=>{try{
  const query={companyId:req.user.companyId,deletedAt:null};
  if(['tech','operator'].includes(req.user.role))query.branchId={$in:[req.user.branchId||null,null]};
  const rows=await getDomainModel('customers').find(query).sort({name:1}).limit(500).lean();
  res.json({items:rows.map(x=>x.name)});
}catch(e){next(e)}});
export default router;
