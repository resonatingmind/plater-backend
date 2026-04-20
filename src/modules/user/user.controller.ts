import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import { userService } from './user.service';
import { updateUserSchema } from './user.validation';

export const userController = {
  async getMe(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ message: 'Unauthorized' });

      const user = await userService.getById(userId);
      if (!user) return res.status(404).json({ message: 'User not found' });

      res.status(200).json(user);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  },

  async updateMe(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return res.status(401).json({ message: 'Unauthorized' });

      const validatedData = updateUserSchema.parse(req.body);
      const result = await userService.update(userId, validatedData);

      res.status(200).json({
        message: result.emailChanged 
          ? 'Profile updated. Please verify your new email address.' 
          : 'Profile updated successfully',
        ...result
      });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: 'Validation failed', errors: error.errors });
      }
      
      const clientErrors = ['Phone number already in use', 'Email already in use', 'User not found'];
      if (clientErrors.includes(error.message)) {
        return res.status(400).json({ message: error.message });
      }
      
      res.status(500).json({ message: error.message });
    }
  }
};
