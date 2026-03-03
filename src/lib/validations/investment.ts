import { z } from "zod";

export const investmentSchema = z.object({
  amount: z.number().min(1000, "Minimum investment is KES 1,000"),
  paymentMethod: z.enum(["MPESA", "KCB_BANK", "CARD", "BANK_TRANSFER"]),
  riskAcknowledged: z.literal(true, {
    message: "You must acknowledge the investment risks",
  }),
  phoneNumber: z.string().optional(),
});

export type InvestmentFormData = z.infer<typeof investmentSchema>;
