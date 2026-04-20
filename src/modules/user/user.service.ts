import { prisma } from '../../config/db';
import { UpdateUserInput } from './user.validation';

export const userService = {
  async getById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        isVerified: true,
        createdAt: true,
      },
    });
  },

  async update(id: string, data: UpdateUserInput) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new Error('User not found');

    const phoneValue = data.phone?.trim() || null;

    // Check if phone already exists for another user
    if (phoneValue && phoneValue !== user.phone) {
      const existingUserWithPhone = await prisma.user.findUnique({
        where: { phone: phoneValue },
      });
      if (existingUserWithPhone) {
        throw new Error('Phone number already in use');
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        phone: phoneValue,
      },
    });

    return {
      user: updatedUser,
      emailChanged: false,
    };
  },
};
