require('dotenv').config();
const app=require('./App');
const connectDb=require('./config/db');

const startServer=async()=>{
    try{
        await connectDb();
        const port = process.env.PORT || 3000;
        app.listen(port,()=>{
            console.log(`Server is running on port ${port}`);
        });
    }catch(err){
        console.error('Server failed to start:', err.message);
        process.exit(1);
    }
};

startServer();