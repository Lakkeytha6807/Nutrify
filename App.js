const express=require('express');
const helmet= require('helmet');
const cors=require('cors');


//getting route config
const userRoutes=require('./routes/userRoutes');
const trackRoutes=require('./routes/trackRoutes');
const foodRoutes=require('./routes/foodRoutes'); 

//creating server
const app=express()

//applying security  to all routes
app.use(express.json());
app.use(helmet());
app.use(cors());

//Health check
app.get("/", (req, res) => {
  res.status(200).send({ status: "ok", service: "Nutrify API" });
});

//Routes
app.use("/api/users",userRoutes);
app.use("/api/tracks",trackRoutes);
app.use("/api/foods",foodRoutes);


module.exports=app;