import mongoose from 'mongoose';
const schema=new mongoose.Schema({key:{type:String,required:true,unique:true},status:{type:String,enum:['open','claimed','complete'],default:'open'},claimedAt:Date,completedAt:Date},{timestamps:true});export default mongoose.models.SetupState||mongoose.model('SetupState',schema);
