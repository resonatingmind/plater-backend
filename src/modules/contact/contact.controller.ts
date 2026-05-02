import { Request, Response } from 'express';
import { contactSchema } from './contact.schema';
import { ContactService } from './contact.service';

export class ContactController {
  static async handleContactSubmission(req: Request, res: Response) {
    try {
      // Validate request body
      const validatedData = contactSchema.parse(req.body);

      // Process submission
      const result = await ContactService.createContactMessage(validatedData);

      return res.status(200).json({
        success: true,
        message: 'Your message has been sent successfully',
        data: result,
      });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({
          error: 'Validation failed',
          message: error.errors[0].message,
        });
      }

      console.error('Contact submission error:', error);
      return res.status(500).json({
        error: 'Internal server error',
        message: error.message || 'Failed to process contact submission',
      });
    }
  }
}
