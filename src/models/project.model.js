import mongoose from "mongoose";

const projectSchema=mongoose.Schema({
    name:{
        type:String,
        required:true,
        unique:true
    },
    description:{
        type:String,
        required:true
    },
    status:{
        type:String,
        default:"pending",
        enum:["pending","inprogress","completed"],
        required:true,
    },
    projectManagers:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            required:true,
        }
    ], 
    teamMembers:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            required:true,
        }
    ],
    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
    },
    deadline:{
        type:Date,
        required:true,
    }
},{
    timestamps:true
})

const Project=mongoose.model("Project",projectSchema);

export default Project;    