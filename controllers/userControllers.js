const bcrypt=require('bcrypt');
const jwt=require('jsonwebtoken');
const userModel=require('../models/userSchema');

const Register = (req,res)=>{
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
}


const Login = async(req,res)=>{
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
}

const users = async(req,res)=>{
    try{
        let data=await userModel.find()
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({ "message":"server failed to load" });
        console.log(err);
    }
}

module.exports={Login,Register,users}