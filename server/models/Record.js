import mongoose from 'mongoose';
const schema=new mongoose.Schema({moduleKey:{type:String,required:true,index:true},companyId:{type:mongoose.Schema.Types.ObjectId,ref:'Company',required:true,index:true},branchId:{type:mongoose.Schema.Types.ObjectId,ref:'Branch',default:null,index:true},createdBy:{type:mongoose.Schema.Types.ObjectId,ref:'User'},updatedBy:{type:mongoose.Schema.Types.ObjectId,ref:'User'},data:{type:mongoose.Schema.Types.Mixed,required:true},deletedAt:{type:Date,default:null}},{timestamps:true,strict:true});
schema.index({companyId:1,moduleKey:1,createdAt:-1});schema.index({companyId:1,branchId:1,moduleKey:1});
export default mongoose.models.Record||mongoose.model('Record',schema);
