
const jwt = require('jsonwebtoken');

const Middleware = (req, res, next) => {
    const auth = req.headers.authorization;

    if (!auth || !auth.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Unauthorized user"
        });
    }

    const token = auth.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Unauthorized user"
        });
    }

    jwt.verify(
        token,
        process.env.secret_Key,
        (err, decoded) => {
            if (err) {
                return res.status(401).json({
                    message: "Invalid or expired token"
                });
            }

            req.user = decoded;
            next();
        }
    );
};


const adminMiddleware = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            message: "Only admins are allowed"
        });
    }

    next();
};


module.exports = {
    Middleware,
    adminMiddleware
};
