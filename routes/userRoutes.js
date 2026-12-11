
const express = require('express');
const router = express.Router();

const {
    Login,
    Register,
    users
} = require('../controllers/userControllers');

const rateLimit = require('../middlewares/rateLimiter');

const {
    Middleware,
    adminMiddleware
} = require('../middlewares/authMiddleware');

router.post('/login', rateLimit, Login);

router.post('/register', rateLimit, Register);

router.get('/users', Middleware, adminMiddleware, users);

module.exports = router;
