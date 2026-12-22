import mongoose from 'mongoose';
const schema=new mongoose.Schema({name:{type:String,required:true,trim:true},registrationId:{type:String,trim:true},email:{type:String,lowercase:true,trim:true},phone:String,status:{type:String,default:'Active'},timezone:{type:String,default:'Asia/Karachi'},currency:{type:String,default:'PKR'}},{timestamps:true});
export default mongoose.models.Company||mongoose.model('Company',schema);
