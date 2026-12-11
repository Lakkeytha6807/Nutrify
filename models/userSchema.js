const mongoose=require('mongoose')

let userSchema=mongoose.Schema({
  name:{
    type:String,
    required:[true,"name is required"],
    minLength:[3,"name should be minimum 3 characters"],
},
  age:{
    type:Number,
    required:[true,"age is required"],
    min:[16,"Age shoud be minimum 16 years"]
  },
  email:{
    type:String,
    required:[true,"email is required"],
    unique:[true,"email already registered"],
    trim:true,
    lowercase:true,
  },
  password:{
    type:String,
    required:[true,"password is required"],
    minLength:[8,"password should be minimum 8 characters"]
  },
  height:{
    type:Number,
    required:[true,"Height is required"],

  },
  weight:{
    type:Number,
    required:[true,"Weight is required"]
  },
  role:{
    type:String,
    required:[true,"role is required"],
    enum:["user","admin"],
  }
},{timestamps:true})

let userModel=mongoose.model("users",userSchema);

module.exports=userModel;