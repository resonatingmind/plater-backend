import { Resend } from 'resend';
import { prisma } from '../../config/db';
import { env } from '../../config/env';
import { ContactInput } from './contact.schema';

const resend = new Resend(env.resendApiKey);

export class ContactService {
  static async createContactMessage(data: ContactInput) {
    const { name, email, message } = data;

    // 1. Store in Database via Prisma
    try {
      await prisma.contactMessage.create({
        data: {
          name,
          email,
          message,
          status: 'new',
        },
      });
    } catch (dbError) {
      console.error('Prisma error storing contact message:', dbError);
      throw new Error('Failed to store contact message');
    }

    // 2. Send Email via Resend
    try {
      await resend.emails.send({
        from: env.senderEmail,
        to: 'joinplater@gmail.com',
        subject: 'New Contact Form Submission',
        html: `
          <h3>New Contact Form Submission</h3>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Message:</strong></p>
          <p>${message}</p>
        `,
      });
    } catch (emailError) {
      // We log the error but don't fail the whole request if email fails after DB success
      console.error('Error sending contact notification email:', emailError);
    }

    return { success: true };
  }
}
