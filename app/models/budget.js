import mongoose from "mongoose";
import { unpatchedSetImmediate } from "next/dist/server/node-environment-extensions/fast-set-immediate.external";
const { model, Schema } = mongoose
const BudgetSchema = new mongoose.Schema({
    
        userId: String,
        category: String,
        amount: String,
        date: Date
    
})

export default mongoose.models.budget || model ("budget", BudgetSchema)