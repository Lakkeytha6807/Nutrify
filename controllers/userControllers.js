
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userSchema');

// REGISTER CONTROLLER
const Register = async (req, res) => {
    try {
        const {
            name,
            age,
            email,
            password,
            height,
            weight,
            role
        } = req.body;

        console.log("REGISTER REQUEST:", {
            email,
            role
        });

        const normalizedEmail = String(email || '')
            .trim()
            .toLowerCase();

        if (!normalizedEmail) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        if (!password || password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        if (!["user", "admin"].includes(role)) {
            return res.status(400).json({
                message: "Please select a valid role"
            });
        }

        const existingUser = await userModel.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await userModel.create({
            name: String(name || '').trim(),
            age: Number(age),
            email: normalizedEmail,
            password: hashedPassword,
            height: Number(height),
            weight: Number(weight),
            role: role
        });

        console.log("SAVED USER:", {
            email: newUser.email,
            role: newUser.role
        });

        return res.status(201).json({
            message: `${newUser.role} registered successfully`,
            role: newUser.role
        });

    } catch (err) {
        console.log("Register error:", err);

        if (err.code === 11000) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        if (err.name === "ValidationError") {
            return res.status(400).json({
                message: err.message
            });
        }

        return res.status(500).json({
            message: "Registration failed"
        });
    }
};


// LOGIN CONTROLLER
const Login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const normalizedEmail = String(email || '')
            .trim()
            .toLowerCase();

        if (!normalizedEmail || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const data = await userModel.findOne({
            email: normalizedEmail
        });

        if (!data) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            data.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid password"
            });
        }

        if (!process.env.secret_Key) {
            throw new Error("JWT secret is not configured");
        }

        const token = jwt.sign(
            {
                id: data._id.toString(),
                role: data.role,
                email: data.email
            },
            process.env.secret_Key,
            {
                expiresIn: '1d'
            }
        );

        console.log("LOGIN SUCCESS:", {
            email: data.email,
            role: data.role
        });

        return res.status(200).json({
            message: "Login successful",
            token,
            role: data.role
        });

    } catch (err) {
        console.log("Login error:", err);

        return res.status(500).json({
            message: "Login failed. Please try again."
        });
    }
};


// GET ALL USERS CONTROLLER
const users = async (req, res) => {
    try {
        const data = await userModel
            .find()
            .select('-password');

        return res.status(200).json(data);

    } catch (err) {
        console.log("Users error:", err);

        return res.status(500).json({
            message: "Server failed to load users"
        });
    }
};


// EXPORT
module.exports = {
    Login,
    Register,
    users
};
