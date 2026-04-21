import { Day } from '@prisma/client';
import { z } from 'zod';

export const updateRestaurantSchema = z.object({
  name: z.string().min(1, 'Restaurant name is required'),
  logoUrl: z.string().nullable().optional(),
  gstNumber: z.preprocess((val) => val === '' ? null : val, z.string().nullable().optional()),

  addressLine1: z.string().min(1, 'Address is required'),
  addressLine2: z.string().nullable().optional(),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  pincode: z.string().min(1, 'Pincode is required'),
  mapLink: z.string().nullable().optional(),
  phone: z.string().min(1, 'Phone is required'),

  openingTime: z.string().min(1, 'Opening time is required'),
  closingTime: z.string().min(1, 'Closing time is required'),
  daysOpen: z.array(z.string()).min(1, 'At least one day must be selected'),

  autoAcceptOrders: z.boolean(),
  allowSpecialInstructions: z.boolean(),
  orderingMode: z.enum(['TABLE', 'DIRECT']),

  acceptCash: z.boolean(),
  acceptUPI: z.boolean(),
  upiId: z.string().nullable().optional(),

  gstEnabled: z.boolean(),
  gstPercentage: z.coerce.number().min(0).max(100).nullable().optional(),
  serviceCharge: z.coerce.number().min(0).nullable().optional(),
  currency: z.string(),
  isActive: z.boolean().optional(),
}).partial().refine((data) => {
  if (data.acceptUPI && !data.upiId) {
    return false;
  }
  return true;
}, {
  message: "UPI ID is required when UPI payments are enabled",
  path: ["upiId"],
}).refine((data) => {
  if (data.gstEnabled && data.gstPercentage === null) {
    return false;
  }
  return true;
}, {
  message: "GST Percentage is required when GST is enabled",
  path: ["gstPercentage"],
});

export type UpdateRestaurantInput = z.infer<typeof updateRestaurantSchema>;
