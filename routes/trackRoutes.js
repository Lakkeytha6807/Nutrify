const express=require('express')
const router=express.Router()

const{myTrack,myTrackdate,addFoodTrack}= require("../controllers/trackControllers")
const {Middleware} = require("../middlewares/authMiddleware")

router.post("/addFoodTrack",Middleware,addFoodTrack)
router.post("/mytrack/:id/:date",Middleware,myTrackdate)
router.post("/mytrack/:id",Middleware,myTrack)

module.exports=router