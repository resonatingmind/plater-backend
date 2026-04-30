"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateRestaurantSchema = void 0;
const zod_1 = require("zod");
exports.updateRestaurantSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Restaurant name is required'),
    logoUrl: zod_1.z.string().nullable().optional(),
    gstNumber: zod_1.z.preprocess((val) => val === '' ? null : val, zod_1.z.string().nullable().optional()),
    addressLine1: zod_1.z.string().min(1, 'Address is required'),
    addressLine2: zod_1.z.string().nullable().optional(),
    city: zod_1.z.string().min(1, 'City is required'),
    state: zod_1.z.string().min(1, 'State is required'),
    pincode: zod_1.z.string().min(1, 'Pincode is required'),
    mapLink: zod_1.z.string().nullable().optional(),
    phone: zod_1.z.string().min(1, 'Phone is required'),
    openingTime: zod_1.z.string().min(1, 'Opening time is required'),
    closingTime: zod_1.z.string().min(1, 'Closing time is required'),
    daysOpen: zod_1.z.array(zod_1.z.string()).min(1, 'At least one day must be selected'),
    autoAcceptOrders: zod_1.z.boolean(),
    allowSpecialInstructions: zod_1.z.boolean(),
    orderingMode: zod_1.z.enum(['TABLE', 'DIRECT']),
    acceptCash: zod_1.z.boolean(),
    acceptUPI: zod_1.z.boolean(),
    upiId: zod_1.z.string().nullable().optional(),
    gstEnabled: zod_1.z.boolean(),
    gstPercentage: zod_1.z.coerce.number().min(0).max(100).nullable().optional(),
    serviceCharge: zod_1.z.coerce.number().min(0).nullable().optional(),
    currency: zod_1.z.string(),
    isActive: zod_1.z.boolean().optional(),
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
