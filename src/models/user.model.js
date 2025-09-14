import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema=mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true,
        
    },
    password:{
        type:String,
        required:true
    },
    role: {
      type: String,
      enum: ["employee", "manager", "admin"], // Valid roles
      required: true,
    },
    isActive:{
        type:Boolean,
        default:true,
    },
    lastLogin:{
        type:Date,
        default:Date.now(),
    },
},{
    timestamps:true
})

userSchema.pre("save",async function(next){
    
    //Important for hasing user passwords
    if(!this.isModified("password")) return next();

    try {
        const salt=await bcrypt.genSalt(10);
        this.password=await bcrypt.hash(this.password,salt);
        next();
    } catch (error) {
        console.log("Error at users password pre hook process: ", error)
        next(error);
    }
});

userSchema.methods.matchPassword =async function(enteredPassword){
    const isPasswordCorrect=await bcrypt.compare(enteredPassword,this.password)
    return isPasswordCorrect;
}

 


const User = mongoose.model("User", userSchema);
export default User;