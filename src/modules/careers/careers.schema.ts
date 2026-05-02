import { z } from 'zod';

export const careersSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  role_interest: z.string().min(2, 'Please specify a role of interest'),
  recaptchaToken: z.string().optional(),
});

export type CareersInput = z.infer<typeof careersSchema>;
