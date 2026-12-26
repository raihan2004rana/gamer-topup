import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  phone: z
    .string()
    .trim()
    .regex(/^01[3-9]\d{8}$/, "Enter a valid BD mobile number (e.g. 01712345678)")
    .optional()
    .or(z.literal("")),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  phone: z
    .string()
    .trim()
    .regex(/^01[3-9]\d{8}$/, "Enter a valid BD mobile number (e.g. 01712345678)")
    .optional()
    .or(z.literal("")),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters").max(100),
});

export const createOrderSchema = z
  .object({
    gameId: z.string().min(1, "Game is required"),
    packageId: z.string().min(1, "Please select a package"),
    playerUid: z.string().trim().min(3, "Enter a valid Player UID / ID").max(80),
    zoneId: z.string().trim().max(40).optional().or(z.literal("")),
    paymentMethod: z.enum(["WALLET", "BKASH", "NAGAD", "ROCKET"]),
    senderNumber: z.string().trim().max(25).optional().or(z.literal("")),
    trxId: z.string().trim().max(40).optional().or(z.literal("")),
  })
  .superRefine((val, ctx) => {
    if (val.paymentMethod !== "WALLET") {
      if (!val.senderNumber || !/^01[3-9]\d{8}$/.test(val.senderNumber)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Enter a valid 11-digit sender number (e.g. 017XXXXXXXX)",
          path: ["senderNumber"],
        });
      }
      if (!val.trxId || val.trxId.length < 5) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Enter a valid Transaction ID (TrxID)",
          path: ["trxId"],
        });
      }
    }
  });

export const createDepositSchema = z.object({
  method: z.enum(["BKASH", "NAGAD", "ROCKET"]),
  amount: z.coerce
    .number()
    .finite()
    .min(50, "Minimum add money amount is ৳ 50")
    .max(50000, "Maximum single deposit is ৳ 50,000"),
  senderNumber: z
    .string()
    .trim()
    .regex(/^01[3-9]\d{8}$/, "Enter a valid 11-digit sender number (e.g. 017XXXXXXXX)"),
  trxId: z
    .string()
    .trim()
    .min(5, "Enter a valid Transaction ID (at least 5 characters)")
    .max(40),
});

export const adminOrderUpdateSchema = z.object({
  status: z.enum(["PENDING", "PROCESSING", "COMPLETED", "CANCELLED"]),
  adminNote: z.string().trim().max(400).optional().or(z.literal("")),
});

export const adminDepositActionSchema = z.object({
  action: z.enum(["APPROVE", "REJECT"]),
  adminNote: z.string().trim().max(400).optional().or(z.literal("")),
});

export const gameSchema = z.object({
  title: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(100).optional(),
  category: z.enum(["POPULAR", "FREE_FIRE", "TOPUP", "MEMBERSHIP", "GIFT_CARD"]),
  subtitle: z.string().trim().min(2).max(140),
  description: z.string().trim().min(5).max(1000),
  imageUrl: z.string().trim().min(1),
  bannerUrl: z.string().trim().optional().or(z.literal("")),
  deliveryTime: z.string().trim().min(2).max(60),
  requiresZoneId: z.boolean().default(false),
  uidLabel: z.string().trim().min(2).max(60).default("Player UID"),
  uidPlaceholder: z.string().trim().min(2).max(100).default("Enter Player UID"),
  zoneLabel: z.string().trim().max(60).optional().or(z.literal("")),
  zonePlaceholder: z.string().trim().max(100).optional().or(z.literal("")),
  instructions: z.string().trim().max(500).optional().or(z.literal("")),
  badgeText: z.string().trim().max(24).optional().or(z.literal("")),
  isFeatured: z.boolean().default(true),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const packageSchema = z.object({
  gameId: z.string().min(1),
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(200).optional().or(z.literal("")),
  price: z.coerce.number().finite().positive("Price must be greater than 0"),
  originalPrice: z.coerce.number().finite().positive().optional().nullable(),
  bonusText: z.string().trim().max(32).optional().or(z.literal("")),
  inStock: z.boolean().default(true),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const siteSettingsSchema = z.object({
  siteName: z.string().trim().min(2).max(60),
  announcementText: z.string().trim().min(1).max(300),
  announcementEnabled: z.boolean(),
  bkashNumber: z.string().trim().min(5).max(30),
  bkashType: z.string().trim().min(2).max(60),
  nagadNumber: z.string().trim().min(5).max(30),
  nagadType: z.string().trim().min(2).max(60),
  rocketNumber: z.string().trim().min(5).max(30),
  rocketType: z.string().trim().min(2).max(60),
  whatsappUrl: z.string().trim().min(1).max(200),
  telegramUrl: z.string().trim().min(1).max(200),
  supportEmail: z.string().trim().email(),
  supportHours: z.string().trim().min(2).max(100),
  popupEnabled: z.boolean().default(true),
  popupImageUrl: z.string().trim().min(1).max(300),
  popupMessage: z.string().trim().min(1).max(300),
  popupButtonText: z.string().trim().min(1).max(60),
  popupButtonUrl: z.string().trim().min(1).max(300),
});
