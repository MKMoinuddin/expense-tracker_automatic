import mongoose from "mongoose";
import { unpatchedSetImmediate } from "next/dist/server/node-environment-extensions/fast-set-immediate.external";
const{Schema,model}=mongoose
const ExpenseSchema=new mongoose.Schema({
    userId:String,
    title:String,
    amount:String,
    category:String,
    description:String,
    date:Date,
    importHash: { type: String },
    bankName: { type: String },
    originalNote: { type: String },
    createdAt:{type:Date,default:Date.now},
})
ExpenseSchema.index({ userId: 1, importHash: 1 }, { unique: true, partialFilterExpression: { importHash: { $type: "string" } } });

export default mongoose.models.expense||model("expense",ExpenseSchema)