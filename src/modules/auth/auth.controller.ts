import { Request, Response } from 'express';
import { authService } from './auth.service';
import { 
  signupSchema, 
  loginSchema, 
  forgotPasswordSchema, 
  resetPasswordSchema 
} from './auth.validation';

export const authController = {
  async signup(req: Request, res: Response) {
    try {
      const data = signupSchema.parse(req.body);
      const result = await authService.signup(data);
      res.status(201).json({ 
        message: 'Signup successful, please verify your email',
        ...result
      });
    } catch (error: any) {
      console.error('Signup Error:', error);
      let message = 'Internal server error';
      if (error.name === 'ZodError') {
        message = error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', ');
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

  async verifyEmail(req: Request, res: Response) {
    try {
      const token = req.query.token as string;
      if (!token) {
        return res.status(400).json({ error: 'Token is required', message: 'Token is required' });
      }
      const result = await authService.verifyEmail(token);
      res.status(200).json({ 
        message: 'Email verified successfully',
        ...result
      });
    } catch (error: any) {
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

  async resendVerification(req: Request, res: Response) {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ error: 'Email is required', message: 'Email is required' });
      }
      await authService.resendVerification(email);
      res.status(200).json({ message: 'Verification email resent' });
    } catch (error: any) {
      console.error('Resend Verification Error:', error);
      let message = 'Internal server error';
      if (error.message === 'User not found' || error.message === 'Email already verified') {
        message = error.message;
        return res.status(400).json({ error: message, message });
      }
      res.status(500).json({ error: message, message });
    }
  },

  async login(req: Request, res: Response) {
    try {
      const data = loginSchema.parse(req.body);
      const result = await authService.login(data);
      res.status(200).json(result);
    } catch (error: any) {
      console.error('Login Error:', error);
      let message = 'Internal server error';
      if (error.name === 'ZodError') {
        message = error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', ');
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

  async forgotPassword(req: Request, res: Response) {
    try {
      const data = forgotPasswordSchema.parse(req.body);
      await authService.forgotPassword(data);
      res.status(200).json({ message: 'Password reset link sent' });
    } catch (error: any) {
      console.error('Forgot Password Error:', error);
      let message = 'Internal server error';
      if (error.name === 'ZodError') {
        message = error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', ');
        return res.status(400).json({ error: message, message });
      }
      res.status(500).json({ error: message, message });
    }
  },

  async resetPassword(req: Request, res: Response) {
    try {
      const data = resetPasswordSchema.parse(req.body);
      await authService.resetPassword(data);
      res.status(200).json({ message: 'Password reset successful' });
    } catch (error: any) {
      console.error('Reset Password Error:', error);
      let message = 'Internal server error';
      if (error.name === 'ZodError') {
        message = error.errors.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', ');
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
