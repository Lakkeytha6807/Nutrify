const express= require('express');
const mongoose= require('mongoose');
const bcrypt=require('bcrypt');
const jwt=require('jsonwebtoken');
const userModel = require('./models/userSchema');
const foodModel = require('./models/foodSchema');
const trackModel = require('./models/trackSchema');
require('dotenv').config();
const helmet=require('helmet')
const limiter=require('express-rate-limit')
const cors=require('cors')


//creating a server
const app=express();
app.use(express.json());
app.use(helmet());
app.use(cors())

const rateLimit=limiter.rateLimit({
    windowMs:5*60*1000,
    limit:5,
    message:"plaese try after 5 minutes"
})
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));
app.use("/login",rateLimit)
app.use("/register",rateLimit)

//middleware
function middleware(req,res,next){
    let auth=req.headers.authorization;
   if(!auth)
   {
    res.status(401).send({"message":"unauthorized user"})
   }
   else{
    let token = auth.split(" ")[1];
    jwt.verify(token,process.env.secret_Key,(err,success)=>{
        if(success){
            req.user=success;
            console.log(success)
            next()
        }
        else{
            res.status(401).send({"message":"invalid token"})
        }
    })
   }
}

//auth middleware
function AuthMiddleware(req,res,next){
    if(req.user.role!="admin"){
        res.status(401).send({"message":"Only admins are allowed"})
    }
    else{
        next()
    }
}





//Register endpoint
app.post('/register',(req,res)=>{
    let userCred=req.body;
    try{
       bcrypt.hash(userCred.password,10,async(err,hashedPassword)=>{
       if(hashedPassword){
        userCred.password=hashedPassword;
        let user=await userModel.create(userCred)
        res.status(201).send({"message": "user registered successfully"})
       }
       })
    }
    catch(err){
        console.log(err);
    }
})

//login endpoint
app.post('/login',async(req,res)=>{
    let userCred=req.body;
    try{
        let data = await userModel.findOne({email:userCred.email})
        if(!data){
            res.send({"message":"user not found"})
        }
        else{
            bcrypt.compare(userCred.password,data.password,(err,success)=>{
                if(success)
                {
                   jwt.sign({id:data._id,role:data.role,email:data.email},process.env.secret_Key,(err,token)=>{
                    if(token){
                        res.send({"message":"Login successful","token":token})
                    }
                    else{
                        res.send({"message":"error in generating token"})
                    }
                   })
                }
                else
                {
                    res.send({"message":"invalid password"})
                }

            })
            
        
        }
    }
    catch(err){
        console.log(err);
    }

})

//foods endpoint
app.get('/foods',middleware,async(req,res)=>{
    try{
        let data=await foodModel.find();
        res.send(data);
    }
    catch(err){
        console.log(err);
    }
})


//get by name
app.get("/foods/:name",middleware,async(req,res)=>{
   let userFood = req.params.name;
   try{
    let data=await foodModel.find({name:{$regex:userFood,$options:'i'}})
    res.status(200).send(data)
    if(!data){
        res.status(200).send({"message":"Food item not found"})
    }
    else{
        res.status(200).send(data)
    }
   }
   catch(err){
    res.status(500).send({"message":"server failed to load"})
   }
})


//user adding food data into track
app.post("/addFoodTrack",middleware,async(req,res)=>{
   let foodData=req.body;
    try{
        let data=await trackModel.create(foodData)
        res.status(201).send({"message":"food item added successfully to track"})

    }
    catch(err){
        res.status(500).send({"message":"server failed to load"})
        console.log(err)
    } 
})

//tracking my Food i have eaten
app.get("/mytrack/:id/:date",async(req,res)=>{
    let userId = req.params.id;
    let userDate =new Date( req.params.date);
    let stringDate=userDate.getDate()+"/"+(userDate.getMonth()+1)+"/"+userDate.getFullYear()
    try{
       let data=await trackModel.find({userId:userId,date:stringDate}).populate('userId').populate('foodId');
        res.send(data)
    }
    catch(err){
        res.status(500).send({"message":"server failed to load"})
        console.log(err)
    }

});

//tracking by date
app.get("/mytrack/:id", async(req,res)=>{
    let userId = req.params.id;
    let id = req.params.id;
        try{
            let data = await trackModel.find({userId:id})
            res.status(200).send(data)
        }
        catch(err){
            res.status(500).send({"message":"Server failed to load"});
            console.log(err)
        }
});

//users endpoint
app.get("/users",middleware,AuthMiddleware,async(req,res)=>{
    try{
        let data=await userModel.find()
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({ "message":"server failed to load" });
        console.log(err);
    }
})

//add new dish
app.post("/addDishes",middleware,AuthMiddleware,async(req,res)=>{
 let userData=req.body;
 try{
    let data=await foodModel.create(userData);
    res.status(201).send({"message":"Dish added successfully"})
 }   
 catch(err){
    res.status(500).send({ "message":"server failed to load" });
    console.log(err);
 } 

})

mongoose.connect(process.env.MONGO_URI)
.then(()=>{
    console.log("connected to database");
})
.catch((err)=>{
    console.log(err);
})

app.listen(process.env.PORT || process.env.port,()=>{
    console.log('server is running on port 3000');
})