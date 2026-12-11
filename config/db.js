const mongoose=require('mongoose')
const connectDb=async()=>{
    try{
        await mongoose.connect(process.env.MONGO_URI)
        console.log("Connected to database")
    }
    catch(err){
        console.error("Failed to connect with mongodb:", err.message)
        throw err
    }
}
module.exports=connectDb;