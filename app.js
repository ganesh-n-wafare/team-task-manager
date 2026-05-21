require('dotenv').config();

const express=require("express");
const mongoose=require("mongoose");
const session=require("express-session");
const User=require("./models/User");
const Task=require("./models/Task");
const app=express();


const MONGO_URL = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/taskDB";
main()
.then(()=>{
        console.log("Connected to Database!!");
    })
    .catch((err)=>{
        console.log(err);
});

async function main(){
    await mongoose.connect(MONGO_URL);
}

app.set("view engine","ejs");
app.use(express.urlencoded({extended:true}));
app.use(session({secret:"secret-key",resave:false,saveUninitialized:true}));

app.get("/",(req,res)=>res.render("login"));

app.get("/login",(req,res)=>{
    res.render("login");
});

app.post("/login",async(req,res)=>{
    const user=await User.findOne({username:req.body.username,password:req.body.password});
if(user){
        req.session.user=user;
    res.redirect("/dashboard");
  }else{
    res.send("Invalid details!!");
  }
});

app.get("/dashboard",async(req,res)=>{
    if(!req.session.user) 
    return res.redirect('/');
        const tasks = await Task.find();
    res.render("dashboard",{user:req.session.user,tasks});
});

app.post("/add-task",async(req,res)=>{
    if (req.session.user.role!=="Admin")return res.send("unapproved");
    const newTask=new Task(req.body);
            await newTask.save();
        res.redirect("/dashboard");
});

app.get("/signup",(req,res)=>{
    res.render('signup');
});

app.post("/signup",async(req,res)=>{
try{
    const newUser=new User({
    username:req.body.username,
        password:req.body.password,
        role:req.body.role
        });
      await newUser.save();
      req.session.user=newUser; 
        res.redirect("/dashboard"); 
}catch(err){
   res.send("Error while cerating account,Try Again!!");
    }
});

app.get("/logout",(req,res)=>{
    res.redirect("/");
});

const port = process.env.PORT || 3000;
app.listen(port, "0.0.0.0", () => {
    console.log(`Server is running on port ${port}`);
});