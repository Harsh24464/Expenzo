const mongoose = require('mongoose');
const colors = require('colors');

//schema design
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, `name is required`]
    },
    email:{
        type: String,
        required:[true, `email is required`],
        unique: true,
    },
    password:{
        type: String,
        required:[true, `password is required`],
        minLength: [6, `password must be at least 6 characters`]
    },
    // Enhanced user profile fields
    profile: {
        avatar: String,
        phone: String,
        dateOfBirth: Date,
        address: {
            street: String,
            city: String,
            state: String,
            country: String,
            zipCode: String
        },
        preferences: {
            defaultCurrency: {
                type: String,
                default: 'USD',
                enum: ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD']
            },
            theme: {
                type: String,
                default: 'light',
                enum: ['light', 'dark', 'auto']
            },
            notifications: {
                email: { type: Boolean, default: true },
                push: { type: Boolean, default: true },
                budgetAlerts: { type: Boolean, default: true },
                recurringReminders: { type: Boolean, default: true }
            },
            dateFormat: {
                type: String,
                default: 'MM/DD/YYYY',
                enum: ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD']
            }
        }
    },
    // Wallet/Account balances
    wallets: [{
        name: {
            type: String,
            required: true
        },
        type: {
            type: String,
            enum: ['cash', 'bank', 'upi', 'credit_card', 'debit_card', 'savings'],
            required: true
        },
        balance: {
            type: Number,
            default: 0
        },
        currency: {
            type: String,
            default: 'USD'
        },
        isActive: {
            type: Boolean,
            default: true
        }
    }],
    // User settings
    isEmailVerified: {
        type: Boolean,
        default: false
    },
    lastLogin: Date,
    loginCount: {
        type: Number,
        default: 0
    },
    // Password reset fields
    resetPasswordToken: String,
    resetPasswordExpires: Date
},{timestamps: true});

//export
const userModel = mongoose.model('User', userSchema);
module.exports = userModel;