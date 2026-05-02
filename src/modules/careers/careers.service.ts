import { prisma } from '../../config/db';
import { CareersInput } from './careers.schema';

export class CareersService {
  static async createCareerInterest(data: CareersInput) {
    const { name, email, role_interest } = data;

    try {
      await prisma.careerInterest.create({
        data: {
          name,
          email,
          roleInterest: role_interest,
        },
      });
    } catch (dbError) {
      console.error('Prisma error storing career interest:', dbError);
      throw new Error('Failed to store career interest');
    }

    return { success: true };
  }
}
