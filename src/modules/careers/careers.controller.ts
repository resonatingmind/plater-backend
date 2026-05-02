import { Request, Response } from 'express';
import { careersSchema } from './careers.schema';
import { CareersService } from './careers.service';

export class CareersController {
  static async handleCareerSubmission(req: Request, res: Response) {
    try {
      // Validate request body
      const validatedData = careersSchema.parse(req.body);

      // Process submission
      const result = await CareersService.createCareerInterest(validatedData);

      return res.status(200).json({
        success: true,
        message: 'Your interest has been recorded successfully',
        data: result,
      });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({
          error: 'Validation failed',
          message: error.errors[0].message,
        });
      }

      console.error('Career interest submission error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        message: error.message || 'Failed to process career interest submission',
      });
    }
  }
}
