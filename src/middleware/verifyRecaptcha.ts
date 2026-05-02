import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';

export const verifyRecaptcha = async (req: Request, res: Response, next: NextFunction) => {
  const { recaptchaToken } = req.body;

  if (!recaptchaToken) {
    return res.status(400).json({
      error: 'reCAPTCHA token is required',
      message: 'Please complete the reCAPTCHA verification',
    });
  }

  try {
    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `secret=${env.recaptchaSecretKey}&response=${recaptchaToken}`,
    });

    const data = await response.json() as { success: boolean; 'error-codes'?: string[] };

    if (!data.success) {
      console.error('reCAPTCHA verification failed:', data['error-codes']);
      return res.status(400).json({
        error: 'reCAPTCHA verification failed',
        message: 'Invalid reCAPTCHA token',
      });
    }

    next();
  } catch (error) {
    console.error('Error verifying reCAPTCHA:', error);
    return res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to verify reCAPTCHA',
    });
  }
};
