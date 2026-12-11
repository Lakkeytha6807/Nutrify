
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        minlength: [3, "Name should be minimum 3 characters"]
    },

    age: {
        type: Number,
        required: [true, "Age is required"],
        min: [16, "Age should be minimum 16 years"]
    },

    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        trim: true,
        lowercase: true
    },

    password: {
        type: String,
        required: [true, "Password is required"],
        minlength: [8, "Password should be minimum 8 characters"]
    },

    height: {
        type: Number,
        required: [true, "Height is required"]
    },

    weight: {
        type: Number,
        required: [true, "Weight is required"]
    },

    role: {
        type: String,
        required: true,
        enum: ["user", "admin"],
        default: "user"
    }

}, {
    timestamps: true
});

const userModel = mongoose.model("users", userSchema);

module.exports = userModel;
