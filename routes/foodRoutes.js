const express=require('express')
const router=express.Router()

const{Foods,Search,AddNewFood}=require('../controllers/foodControllers')

const{Middleware,adminMiddleware} = require('../middlewares/authMiddleware')

router.get("/foods",Middleware,Foods)
router.get("/foods/:name",Middleware,Search)
router.post("/addDishes",Middleware,adminMiddleware,AddNewFood)

module.exports=router;