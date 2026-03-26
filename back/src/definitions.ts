import { ZodError, z } from "zod";
import { Request, Response } from "express";

export class ValidationError extends Error {
  status = 400;
  details: any;

  constructor(details: ZodError) {
    super("Validation failed");
    const data = z.treeifyError(details);
    this.details = data;
  }
}

export type RequestExt = Request & {
  user: any;
};

export interface IdentFromScan{
  ident: string,
}

export interface OrderFromScan{
  order: string,
  description?:string,
  material:string,
  count: number,
}

export interface ScanCreate {
    email: string,
    data: string,
    details?: string,
}







export type SerialNumber = {
  id: number;
  sn: string;
  scanId: number;
  orderId: number | null;
  position: number;
};

export type Order = {
  id: number;
  number: string;
  details: string | null;
  materials: string;
  countItems: number;
  scanId: number;
};

export type OrderResult = {
  resultOrder: Order;
  assignedSerialNumberPositions: number[];
  isIdentAddedToOrder: boolean;
  errorMessage: string;

};


export type IdentResult = OrderResult & {
  resultSerialNumber: SerialNumber;
};

export type NewIdentResult = {
   newIdentNumber: string; 
   identScanData: string;
   errorMessage: string;
}



