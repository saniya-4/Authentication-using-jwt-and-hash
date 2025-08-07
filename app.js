const express=require('express')
const cookieParser=require('cookie-parser')
const app=express();
const path=require('path')
const userModel=require('./models/user.js')
const bcrypt=require('bcrypt');
const jwt=require('jsonwebtoken');
app.use(express.json());
app.use(express.urlencoded({extended:true}))
app.use(express.static(path.join(__dirname,'public')))
app.use(cookieParser()); 
app.set("view engine","ejs");
app.get('/',(req,res)=>
{
  res.render('index');
})
app.post('/create',(req,res)=>
{
  let {username,email,password,age}=req.body;
  bcrypt.genSalt(10,(err,salt)=>
  {
    bcrypt.hash(password,salt,async(err,hash)=>
    {
     let createdUser=await userModel.create({
      username,
      email,
      password:hash,
      age
      

     })
     let token=jwt.sign({email},"ssfff");
     //sending the token created by the server to the frontend
     res.cookie("token",token);
     res.send(createdUser);
     
    })
  })
  
  

})
app.get('/login',function(req,res){
  res.render("login");
})
app.post('/login',async function(req,res){
  let user=await userModel.findOne({email:req.body.email})
  if(!user)
  {
    
    res.send("something went wrong");

  }
  bcrypt.compare(req.body.password,user.password,function(err,result)
{
  if(result)
  {
    let token=jwt.sign({email:user.email},"ssfff");
     //sending the token created by the server to the frontend
     res.cookie("token",token);
    res.send("Yes you can login")
  }
});

})
app.get("/logout",function(req,res){
  
  res.cookie("token","");
  res.redirect("/");
})
app.listen(3000);