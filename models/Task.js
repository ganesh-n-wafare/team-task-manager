const mongoose=require("mongoose");

const taskSchema=new mongoose.Schema({
    title:String,
    description:String,
    assignedTo:String,
    status:{type:String,default:"In Progress"}
});

module.exports=mongoose.model("Task",taskSchema);