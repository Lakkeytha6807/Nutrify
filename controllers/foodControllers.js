const foodModel = require('../models/foodSchema');

const Foods = async(req,res)=>{
    try{
        let data=await foodModel.find();
        return res.status(200).send(data);
    }
    catch(err){
        console.log(err);
        return res.status(500).send({"message":"server failed to load"});
    }
}
const Search = async(req,res)=>{
   const userFood = req.params.name || "";
   try{
    const escaped = userFood.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const data=await foodModel.find({name:{$regex:escaped,$options:'i'}});
    if(data.length === 0){
        return res.status(200).send({"message":"Food item not found"});
    }
    return res.status(200).send(data);
   }
   catch(err){
    console.log(err);
    return res.status(500).send({"message":"server failed to load"});
   }
}


const AddNewFood = async(req,res)=>{
 const userData=req.body;
 try{
    await foodModel.create(userData);
    return res.status(201).send({"message":"Dish added successfully"});
 }
 catch(err){
    console.log(err);
    if(err.name === "ValidationError"){
        return res.status(400).send({"message": err.message});
    }
    return res.status(500).send({ "message":"server failed to load" });
 }
}

module.exports={Foods,Search,AddNewFood};

