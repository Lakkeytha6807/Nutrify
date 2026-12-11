const limiter=require('express-rate-limit')

const rateLimit=limiter.rateLimit({
    windowMs:5*60*1000,
    limit:5,
    message:{"message":"Too many requests. Please try again after 5 minutes."}
})

module.exports=rateLimit;