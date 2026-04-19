import { Resend } from 'resend';
import { env } from '../config/env';

const resend = new Resend(env.resendApiKey);

export const sendEmail = async (to: string, subject: string, body: string) => {
  // If no API key, mock for development
  if (!env.resendApiKey || env.resendApiKey === 're_123456789') {
    console.warn('RESEND_API_KEY is missing or default. Mocking email sending:');
    console.warn(`To: ${to}, Subject: ${subject}`);
    return;
  }

  try {
    const { data, error } = await resend.emails.send({
      from: `Plater <${env.senderEmail}>`,
      to: [to],
      subject: subject,
      html: body,
    });

    if (error) {
      console.error('Error sending email via Resend:', error);
      throw new Error(error.message || 'Failed to send email');
    }

    return data;
  } catch (error) {
    console.error('Error sending email via Resend:', error);
    throw new Error('Failed to send email');
  }
};

export const sendVerificationEmail = async (to: string, token: string) => {
  const verificationLink = `${env.frontendUrl}/verify-email?token=${token}`;
  
  const subject = 'Verify your email for Plater';
  const body = `
    <h1>Welcome to Plater!</h1>
    <p>Please verify your email by clicking the link below:</p>
    <a href="${verificationLink}">Verify Email</a>
    <p>This link will expire in 15 minutes.</p>
  `;

  return sendEmail(to, subject, body);
};

export const sendPasswordResetEmail = async (to: string, token: string) => {
  const resetLink = `${env.frontendUrl}/reset-password?token=${token}`;
  
  const subject = 'Reset your password for Plater';
  const body = `
    <h1>Password Reset Request</h1>
    <p>You requested to reset your password. Click the link below to set a new password:</p>
    <a href="${resetLink}">Reset Password</a>
    <p>This link will expire in 15 minutes.</p>
    <p>If you didn't request a password reset, you can safely ignore this email.</p>
  `;

  return sendEmail(to, subject, body);
};
