const mongoose=require('mongoose')
const connectDb=async()=>{
    try{ 
    let data=await mongoose.connect(process.env.MONGO_URI)
    console.log("Connected to database")
    }
    catch(err){
        console.llog(err,"Failed to connect with mongodb")
    }
}
module.exports=connectDb;