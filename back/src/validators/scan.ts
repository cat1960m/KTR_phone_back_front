import { z } from "zod";


export const scanHomeBodySchema = z.object({
  data: z.string(),
  details: z.string().optional(),
 });

export const scanOrderBodySchema = z.object({
  data: z.string(),
  details: z.string().optional(),
 });

 export const scanIdentBodySchema = z.object({
  data: z.string(),
  details: z.string().optional(),
  currentOrderNumber: z.string().optional(),
});

export const scanAssignBodySchema = z.object({
  newIdentNumber: z.string(),
  identScanData: z.string(),
  currentOrderNumber: z.string(),
  position: z.number(),
});


export const orderScanSchema = z.object({
  order: z.string(),
  details:z.string(),
  materials:z.string(),
  countItems: z.string(),
  isProduction: z.string().optional()
});

export const scanInstallBodySchema = z.object({
  data: z.string(),
  materials: z.string(),
  parentSN: z.string(),
});
