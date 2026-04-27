import { z } from "zod";

export const scanHomeBodySchema = z.object({
  data: z.string(),
  details: z.string().optional(),
});

export const scanOrderBodySchema = z.object({
  data: z.string(),
  newIdentNumber: z.string(),
  identScanData: z.string(),
});

export const scanIdentBodySchema = z.object({
  data: z.string(),
  currentOrderNumber: z.string(),
  selectedPosition: z.number(),
});

export const scanAssignBodySchemaN = z.object({
  newIdentNumber: z.string(),
  identScanData: z.string(),
  currentOrderNumber: z.string(),
  selectedPosition: z.number(),
});

export const orderScanSchema = z.object({
  order: z.string(),
  details: z.string(),
  materials: z.string(),
  countItems: z.string(),
  isProduction: z.string().optional(),
});

export const scanInstallBodySchemaN = z.object({
  data: z.string(),
  materialNumber: z.string().optional(),
  sn: z.string(),
});

export const BatchBodySchema = z.object({
  name: z.string(),
  count: z.number(),
  materialNumber: z.string(),
  serialNumber: z.string(),
});

export const SNBodySchema = z.object({
  value: z.string(),
  isClient: z.boolean(),
  serialNumber: z.string(),
});

export const TestSchema = z.object({
  value: z.number().optional().nullable(),
  isOk: z.boolean().optional().nullable(),
  isOkOnly: z.boolean(),
  comments: z.string(),
  testId: z.number(),
  serialNumber: z.string(),
  isOrder: z.boolean()
});


