
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userSchema');

// REGISTER CONTROLLER
const Register = async (req, res) => {
    try {
        const { name, age, email, password, height, weight } = req.body;
        const normalizedEmail = String(email || '').trim().toLowerCase();

        if (!normalizedEmail) {
            return res.status(400).send({
                message: "Email is required"
            });
        }

        if (!password || password.length < 8) {
            return res.status(400).send({
                message: "Password should be minimum 8 characters"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await userModel.create({
            name,
            age,
            email: normalizedEmail,
            password: hashedPassword,
            height,
            weight,
            role: "user"
        });

        return res.status(201).send({
            message: "User registered successfully"
        });

    } catch (err) {
        console.log("Register error:", err);

        if (err.code === 11000) {
            return res.status(409).send({
                message: "Email already registered"
            });
        }

        return res.status(400).send({
            message: err.message || "Registration failed"
        });
    }
};


// LOGIN CONTROLLER
const Login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const trimmedEmail = String(email || '').trim();

        if (!trimmedEmail || !password) {
            return res.status(400).send({
                message: "Email and password are required"
            });
        }

        const escapedEmail = trimmedEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const data = await userModel.findOne({
            email: { $regex: new RegExp(`^${escapedEmail}$`, 'i') }
        });

        if (!data) {
            return res.status(404).send({
                message: "User not found"
            });
        }

        const success = await bcrypt.compare(
            password,
            data.password
        );

        if (!success) {
            return res.status(401).send({
                message: "Invalid password"
            });
        }

        if (!process.env.secret_Key) {
            throw new Error("JWT secret is not configured");
        }

        const token = jwt.sign(
            {
                id: data._id,
                role: data.role,
                email: data.email
            },
            process.env.secret_Key,
            { expiresIn: '1d' }
        );

        return res.status(200).send({
            message: "Login successful",
            token
        });

    } catch (err) {
        console.log("Login error:", err);

        return res.status(500).send({
            message: "Login failed. Please try again."
        });
    }
};


// GET ALL USERS CONTROLLER
const users = async (req, res) => {
    try {
        const data = await userModel.find().select('-password');

        return res.status(200).send(data);

    } catch (err) {
        console.log("Users error:", err);

        return res.status(500).send({
            message: "Server failed to load"
        });
    }
};


// EXPORT CONTROLLERS
module.exports = {
    Login,
    Register,
    users
};
