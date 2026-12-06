import { z } from "zod";
import { isValidISODate } from "./dates";

const isoDate = z.string().refine(isValidISODate, "Use a valid date (YYYY-MM-DD).");

export const stayDetailsSchema = z.object({
  studioSlug: z.string().min(1),
  checkIn: isoDate,
  checkOut: isoDate,
  guests: z.coerce.number().int().min(1).max(6),
});

export const guestDetailsSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(80),
  email: z.email("Please enter a valid email address."),
  countryCode: z.string().regex(/^\+\d{1,4}$/, "Choose a country code."),
  whatsapp: z
    .string()
    .transform((v) => v.replace(/[\s()-]/g, ""))
    .pipe(z.string().regex(/^\d{6,14}$/, "Enter a valid WhatsApp number.")),
  specialRequests: z.string().trim().max(500, "Keep requests under 500 characters.").optional().default(""),
  consent: z.literal(true, { error: "Please accept the house policies to continue." }),
});

export const orderRequestSchema = stayDetailsSchema;

export const paymentSchema = z.object({
  provider: z.enum(["razorpay", "mock"]),
  orderId: z.string().min(1),
  paymentId: z.string().min(1),
  signature: z.string().optional(),
});

export const confirmRequestSchema = z.object({
  stay: stayDetailsSchema,
  guest: guestDetailsSchema,
  payment: paymentSchema,
});

export type StayDetails = z.infer<typeof stayDetailsSchema>;
export type GuestDetailsInput = z.input<typeof guestDetailsSchema>;
export type GuestDetails = z.infer<typeof guestDetailsSchema>;
export type ConfirmRequest = z.infer<typeof confirmRequestSchema>;

export type NotificationStatus = "sent" | "mocked" | "failed";

export type ConfirmResponse = {
  reference: string;
  studioName: string;
  locationName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  total: number;
  paymentId: string;
  mapsUrl: string;
  notifications: {
    email: { status: NotificationStatus; detail?: string };
    whatsapp: { status: NotificationStatus; detail?: string };
  };
  /** Only present in test mode, so the UI can preview what the guest receives. */
  preview?: { emailHtml: string; whatsappText: string };
};
