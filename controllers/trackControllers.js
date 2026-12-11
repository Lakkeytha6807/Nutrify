const trackModel=require('../models/trackSchema')

const myTrack = async(req, res)=>{
    const id = req.params.id;
    if(req.user.id !== id && req.user.role !== "admin"){
        return res.status(403).send({"message":"Access denied"});
    }
    try{
        const data = await trackModel.find({userId:id}).populate('userId','-password').populate('foodId');
        return res.status(200).send(data);
    }
    catch(err){
        console.log(err);
        return res.status(500).send({"message":"Server failed to load"});
    }
}


const myTrackdate = async(req,res)=>{
    const userId = req.params.id;
    if(req.user.id !== userId && req.user.role !== "admin"){
        return res.status(403).send({"message":"Access denied"});
    }
    const userDate = new Date(req.params.date);
    if(Number.isNaN(userDate.getTime())){
        return res.status(400).send({"message":"Invalid date format"});
    }
    const stringDate = userDate.getDate()+"/"+(userDate.getMonth()+1)+"/"+userDate.getFullYear();
    try{
        const data = await trackModel.find({userId:userId,date:stringDate}).populate('userId','-password').populate('foodId');
        return res.status(200).send(data);
    }
    catch(err){
        console.log(err);
        return res.status(500).send({"message":"server failed to load"});
    }
}


const addFoodTrack = async(req,res)=>{
    const { foodId, date, quantity } = req.body;
    try{
        await trackModel.create({
            userId: req.user.id,
            foodId,
            date,
            quantity
        });
        return res.status(201).send({"message":"food item added successfully to track"});
    }
    catch(err){
        console.log(err);
        if(err.name === "ValidationError" || err.name === "CastError"){
            return res.status(400).send({"message": err.message});
        }
        return res.status(500).send({"message":"server failed to load"});
    }
}


module.exports={myTrack,myTrackdate,addFoodTrack};