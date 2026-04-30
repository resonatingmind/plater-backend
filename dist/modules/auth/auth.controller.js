"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authController = void 0;
const auth_service_1 = require("./auth.service");
const auth_validation_1 = require("./auth.validation");
exports.authController = {
    async signup(req, res) {
        try {
            const data = auth_validation_1.signupSchema.parse(req.body);
            const result = await auth_service_1.authService.signup(data);
            res.status(201).json({
                message: 'Signup successful, please verify your email',
                ...result
            });
        }
        catch (error) {
            console.error('Signup Error:', error);
            let message = 'Internal server error';
            if (error.name === 'ZodError') {
                message = error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
                return res.status(400).json({ error: message, message });
            }
            if (error.message === 'Email already exists') {
                message = error.message;
                return res.status(400).json({ error: message, message });
            }
            if (error.code === 'P2002') {
                const field = error.meta?.target?.[0] || 'field';
                message = `That ${field} is already in use`;
                return res.status(400).json({ error: message, message });
            }
            res.status(500).json({ error: message, message });
        }
    },
    async verifyEmail(req, res) {
        try {
            const token = req.query.token;
            if (!token) {
                return res.status(400).json({ error: 'Token is required', message: 'Token is required' });
            }
            const result = await auth_service_1.authService.verifyEmail(token);
            res.status(200).json({
                message: 'Email verified successfully',
                ...result
            });
        }
        catch (error) {
            console.error('Verify Email Error:', error);
            let message = 'Internal server error';
            if (error.name === 'TokenError') {
                message = error.message;
                return res.status(401).json({ error: message, message });
            }
            if (error.message === 'User not found') {
                message = error.message;
                return res.status(404).json({ error: message, message });
            }
            res.status(500).json({ error: message, message });
        }
    },
    async resendVerification(req, res) {
        try {
            const { email } = req.body;
            if (!email) {
                return res.status(400).json({ error: 'Email is required', message: 'Email is required' });
            }
            await auth_service_1.authService.resendVerification(email);
            res.status(200).json({ message: 'Verification email resent' });
        }
        catch (error) {
            console.error('Resend Verification Error:', error);
            let message = 'Internal server error';
            if (error.message === 'User not found' || error.message === 'Email already verified') {
                message = error.message;
                return res.status(400).json({ error: message, message });
            }
            res.status(500).json({ error: message, message });
        }
    },
    async login(req, res) {
        try {
            const data = auth_validation_1.loginSchema.parse(req.body);
            const result = await auth_service_1.authService.login(data);
            res.status(200).json(result);
        }
        catch (error) {
            console.error('Login Error:', error);
            let message = 'Internal server error';
            if (error.name === 'ZodError') {
                message = error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
                return res.status(400).json({ error: message, message });
            }
            if (error.message === 'Invalid credentials') {
                message = error.message;
                return res.status(401).json({ error: message, message });
            }
            if (error.name === 'ValidationError' && error.message === 'Unverified email') {
                message = error.message;
                return res.status(403).json({ error: message, message });
            }
            res.status(500).json({ error: message, message });
        }
    },
    async forgotPassword(req, res) {
        try {
            const data = auth_validation_1.forgotPasswordSchema.parse(req.body);
            await auth_service_1.authService.forgotPassword(data);
            res.status(200).json({ message: 'Password reset link sent' });
        }
        catch (error) {
            console.error('Forgot Password Error:', error);
            let message = 'Internal server error';
            if (error.name === 'ZodError') {
                message = error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
                return res.status(400).json({ error: message, message });
            }
            res.status(500).json({ error: message, message });
        }
    },
    async resetPassword(req, res) {
        try {
            const data = auth_validation_1.resetPasswordSchema.parse(req.body);
            await auth_service_1.authService.resetPassword(data);
            res.status(200).json({ message: 'Password reset successful' });
        }
        catch (error) {
            console.error('Reset Password Error:', error);
            let message = 'Internal server error';
            if (error.name === 'ZodError') {
                message = error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
                return res.status(400).json({ error: message, message });
            }
            if (error.name === 'TokenError') {
                message = error.message;
                return res.status(401).json({ error: message, message });
            }
            res.status(500).json({ error: message, message });
        }
    },
};
