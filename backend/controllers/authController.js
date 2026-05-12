const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this-in-production';

class AuthController {
    static async signup(req, res) {
        // ... existing code ...
    }

    static async login(req, res) {
        // ... existing code ...
    }

    static async getProfile(req, res) {
        // ... existing code ...
    }

    // FORGOT PASSWORD
    static async forgotPassword(req, res) {
        try {
            const { email } = req.body;

            if (!email) {
                return res.status(400).json({ error: 'Email is required' });
            }

            const user = await User.findByEmail(email);
            
            if (!user) {
                return res.status(404).json({ error: 'No account found with this email address' });
            }

            // Create a password hint from the username (first 2 chars + *** + last 2 chars)
            const usernameHint = user.username.substring(0, 2) + '***' + user.username.substring(user.username.length - 2);
            
            // Create a temporary reset token (valid for 15 minutes)
            const resetToken = jwt.sign(
                { id: user.id, email: user.email, purpose: 'password-reset' },
                JWT_SECRET,
                { expiresIn: '15m' }
            );

            res.json({
                message: `Account found! Username: "${usernameHint}". For security, please create a new account or contact support to reset your password.`,
                username: user.username,
                hint: `Your username is: ${user.username}`
            });
            
        } catch (error) {
            console.error('Forgot password error:', error);
            res.status(500).json({ error: 'Error processing request' });
        }
    }
}

module.exports = AuthController;