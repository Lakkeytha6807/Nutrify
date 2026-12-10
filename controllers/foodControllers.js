const foodModel = require('../models/foodSchema');

const Foods = async(req,res)=>{
    try{
        let data=await foodModel.find();
        res.send(data);
    }
    catch(err){
        console.log(err);
    }
}
const Search = async(req,res)=>{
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
}


const AddNewFood = async(req,res)=>{
 let userData=req.body;
 try{
    let data=await foodModel.create(userData);
    res.status(201).send({"message":"Dish added successfully"})
 }   
 catch(err){
    res.status(500).send({ "message":"server failed to load" });
    console.log(err);
 } 

}

module.exports={Foods,Search,AddNewFood};

