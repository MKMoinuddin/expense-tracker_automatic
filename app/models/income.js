import mongoose from "mongoose";
import { unpatchedSetImmediate } from "next/dist/server/node-environment-extensions/fast-set-immediate.external";
const { Schema, model } = mongoose
const IncomeSchema = new mongoose.Schema({

    userId:String,
    source:String,
    amount:String,
    date:Date,
    category: { type: String },
    description: { type: String },
    importHash: { type: String },
    bankName: { type: String },
    originalNote: { type: String }

})
IncomeSchema.index({ userId: 1, importHash: 1 }, { unique: true, partialFilterExpression: { importHash: { $type: "string" } } });

export default mongoose.models.income||model("income",IncomeSchema)