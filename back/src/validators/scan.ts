import { z } from "zod";

export const scanSchema = z.object({
  data: z.string(),
  details: z.string().optional(),
  currentOrderNumber: z.string().optional(),
  // newIdentResult: z
  //   .object({
  //     newIdentNumber: z.string(),
  //     identScanData: z.string(),
  //     errorMessage: z.string(),
  //   })
  //   .optional(),
  position: z.number().optional(),
});

export const orderSchema = z.object({
  order: z.string(),
  description:z.string().optional(),
  material:z.string(),
  count: z.string(),
});
