import mongoose, { models } from "mongoose";
import { unpatchedSetImmediate } from "next/dist/server/node-environment-extensions/fast-set-immediate.external";
const{Schema,model}=mongoose
const UserSchema=new mongoose.Schema({
    username:String,
    email:String,
    pic:String
})
export default mongoose.models.user||model("user",UserSchema)
