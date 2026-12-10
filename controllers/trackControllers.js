const trackModel=require('../models/trackSchema')

const myTrack =  async(req, res)=>{
    let id = req.params.id;
    try{
        let data = await trackModel.find({userId:id})
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({"message":"Server failed to load"});
        console.log(err)
    }
}


const myTrackdate = async(req,res)=>{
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

}


const addFoodTrack = async(req,res)=>{
   let foodData=req.body;
    try{
        let data=await trackModel.create(foodData)
        res.status(201).send({"message":"food item added successfully to track"})

    }
    catch(err){
        res.status(500).send({"message":"server failed to load"})
        console.log(err)
    } 
}


module.exports={myTrack,myTrackdate,addFoodTrack};