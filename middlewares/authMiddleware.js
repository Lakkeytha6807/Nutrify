const jwt=require('jsonwebtoken');

const Middleware = (req,res,next)=>{
    const auth=req.headers.authorization;
    if(!auth || !auth.startsWith("Bearer "))
    {
        return res.status(401).send({"message":"unauthorized user"});
    }
    const token = auth.split(" ")[1];
    if(!token){
        return res.status(401).send({"message":"unauthorized user"});
    }
    jwt.verify(token,process.env.secret_Key,(err,success)=>{
        if(success){
            req.user=success;
            return next();
        }
        return res.status(401).send({"message":"invalid token"});
    });
};


const adminMiddleware = (req,res,next)=>{
    if(!req.user || req.user.role !== "admin"){
        return res.status(403).send({"message":"Only admins are allowed"});
    }
    return next();
};

module.exports={Middleware,adminMiddleware};