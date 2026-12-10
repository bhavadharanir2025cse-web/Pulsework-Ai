import mongoose from "mongoose";
 const UserSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim:true
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true
    },
    passwordHash:{
        type:String,
        required:true,
        trim:true
    },
    role:{
        type:String,
        enum:["admin","member"],
        default:"member"
    }
 }
);
const User = mongoose.model("User", UserSchema, "Users");
export default User;