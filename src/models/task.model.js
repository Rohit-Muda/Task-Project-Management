import mongoose from "mongoose";

const taskSchema=mongoose.Schema({
    project:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Project",
        required:true,
    },
    name:{
        type:String,
        required:true,
    },
    description:{
        type:String,
        required:true,
    },
    status:{
        type:String,
        default:"pending",
        enum:["pending","inprogress","completed"],
        required:true,
    },
    assignedTo:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            required:true,
        }
    ],
    deadline:{
        type:Date,
        required:true,
    },
    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
    },

},{
    timestamps:true
})

const Task=mongoose.model("Task",taskSchema);

export default Task;    