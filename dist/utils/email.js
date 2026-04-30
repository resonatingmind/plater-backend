"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendPasswordResetEmail = exports.sendVerificationEmail = exports.sendEmail = void 0;
const resend_1 = require("resend");
const env_1 = require("../config/env");
const resend = new resend_1.Resend(env_1.env.resendApiKey);
const sendEmail = async (to, subject, body) => {
    // If no API key, mock for development
    if (!env_1.env.resendApiKey || env_1.env.resendApiKey === 're_123456789') {
        console.warn('RESEND_API_KEY is missing or default. Mocking email sending:');
        console.warn(`To: ${to}, Subject: ${subject}`);
        return;
    }
    try {
        const { data, error } = await resend.emails.send({
            from: `Plater <${env_1.env.senderEmail}>`,
            to: [to],
            subject: subject,
            html: body,
        });
        if (error) {
            console.error('Error sending email via Resend:', error);
            throw new Error(error.message || 'Failed to send email');
        }
        return data;
    }
    catch (error) {
        console.error('Error sending email via Resend:', error);
        throw new Error('Failed to send email');
    }
};
exports.sendEmail = sendEmail;
const sendVerificationEmail = async (to, token) => {
    const verificationLink = `${env_1.env.frontendUrl}/verify-email?token=${token}`;
    const subject = 'Verify your email for Plater';
    const body = `
    <h1>Welcome to Plater!</h1>
    <p>Please verify your email by clicking the link below:</p>
    <a href="${verificationLink}">Verify Email</a>
    <p>This link will expire in 15 minutes.</p>
  `;
    return (0, exports.sendEmail)(to, subject, body);
};
exports.sendVerificationEmail = sendVerificationEmail;
const sendPasswordResetEmail = async (to, token) => {
    const resetLink = `${env_1.env.frontendUrl}/reset-password?token=${token}`;
    const subject = 'Reset your password for Plater';
    const body = `
    <h1>Password Reset Request</h1>
    <p>You requested to reset your password. Click the link below to set a new password:</p>
    <a href="${resetLink}">Reset Password</a>
    <p>This link will expire in 15 minutes.</p>
    <p>If you didn't request a password reset, you can safely ignore this email.</p>
  `;
    return (0, exports.sendEmail)(to, subject, body);
};
exports.sendPasswordResetEmail = sendPasswordResetEmail;
