import { PrismaClient, Prisma } from '@prisma/client';
import { prisma } from '../../config/db';
import { hashPassword, comparePassword } from '../../utils/hash';
import {
  generateToken,
  generateVerificationToken,
  generateResetToken,
  verifyToken
} from '../../utils/jwt';
import { sendVerificationEmail, sendPasswordResetEmail } from '../../utils/email';
import { generatePublicId } from '../../utils/generateId';
import { z } from 'zod';
import { 
  signupSchema, 
  loginSchema, 
  forgotPasswordSchema, 
  resetPasswordSchema 
} from './auth.validation';

type SignupInput = z.infer<typeof signupSchema>;
type LoginInput = z.infer<typeof loginSchema>;
type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const authService = {
  async signup(data: SignupInput) {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error('Email already exists');
    }

    const hashedPassword = await hashPassword(data.password);

    const { user, restaurant } = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const newUser = await tx.user.create({
        data: {
          email: data.email,
          password: hashedPassword,
          firstName: data.firstName,
          lastName: data.lastName,
          phone: data.phone,
          isVerified: false,
        },
      });

      let publicId = generatePublicId();
      let isUnique = false;
      let attempts = 0;

      while (!isUnique && attempts < 5) {
        const existing = await tx.restaurant.findUnique({
          where: { publicId },
        });
        if (!existing) {
          isUnique = true;
        } else {
          publicId = generatePublicId();
          attempts++;
        }
      }

      const newRestaurant = await tx.restaurant.create({
        data: {
          name: data.restaurantName,
          publicId,
          ownerId: newUser.id,
          isLive: false,
        },
      });

      return { user: newUser, restaurant: newRestaurant };
    });

    const token = generateVerificationToken(user.id);
    await sendVerificationEmail(user.email, token);

    return { user, restaurant };
  },

  async verifyEmail(token: string) {
    let payload;
    try {
      payload = verifyToken(token);
    } catch (e) {
      const error = new Error('Invalid or expired token');
      error.name = 'TokenError';
      throw error;
    }

    const user = await prisma.user.findUnique({ 
      where: { id: payload.userId },
      include: { restaurant: true }
    });
    
    if (!user) {
      throw new Error('User not found');
    }

    const updateData: any = { isVerified: true };
    if (payload.newEmail) {
      updateData.email = payload.newEmail;
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
      include: { restaurant: true }
    });

    const authToken = generateToken({ userId: updatedUser.id });

    return { 
      token: authToken, 
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName
      }, 
      restaurant: updatedUser.restaurant ? {
        id: updatedUser.restaurant.id,
        publicId: updatedUser.restaurant.publicId,
        name: updatedUser.restaurant.name,
        isLive: updatedUser.restaurant.isLive
      } : null
    };
  },

  async resendVerification(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new Error('User not found');
    }

    if (user.isVerified) {
      throw new Error('Email already verified');
    }

    const token = generateVerificationToken(user.id);
    await sendVerificationEmail(user.email, token);

    return true;
  },

  async login(data: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
      include: { restaurant: true },
    });

    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isMatch = await comparePassword(data.password, user.password);
    if (!isMatch) {
      throw new Error('Invalid credentials');
    }

    if (!user.isVerified) {
      const error = new Error('Unverified email');
      error.name = 'ValidationError';
      throw error;
    }

    const token = generateToken({ userId: user.id });

    return { 
      token, 
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName
      }, 
      restaurant: user.restaurant ? {
        id: user.restaurant.id,
        publicId: user.restaurant.publicId,
        name: user.restaurant.name,
        isLive: user.restaurant.isLive
      } : null
    };
  },

  async forgotPassword(data: ForgotPasswordInput) {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      return true;
    }

    const token = generateResetToken(user.id);
    await sendPasswordResetEmail(user.email, token);
    return true;
  },

  async resetPassword(data: ResetPasswordInput) {
    let payload;
    try {
      payload = verifyToken(data.token);
    } catch (e) {
      const error = new Error('Invalid or expired token');
      error.name = 'TokenError';
      throw error;
    }

    const hashedPassword = await hashPassword(data.newPassword);

    await prisma.user.update({
      where: { id: payload.userId },
      data: { password: hashedPassword },
    });

    return true;
  },
};
