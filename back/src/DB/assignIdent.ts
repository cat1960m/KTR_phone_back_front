import { ScanCreate } from "../definitions";
import { db } from ".";
import { orders, scans, serialNumbers, components } from "./schema";
import { eq } from "drizzle-orm";
import { Response } from "express";
import {
  IdentResult,
  OrderResult,
  OrderDB,
  SerialNumberDB,
  SerialNumberChild,
} from "../../../shared/commonTypes";
import { getIdentResult, getOrderDBbyOrderNumber, getSerialNumberDBByIdentNumber } from "./helpers";
type AssignIdentArgs = {
  identNumber: string;
  currentOrderNumber: string;
  scanCreate: ScanCreate;
  res: Response;
  position: number;
};

export const assignIdent = async ({
  identNumber,
  currentOrderNumber,
  scanCreate,
  res,
  position,
}: AssignIdentArgs) => {


  const serialNumberFound =  await getSerialNumberDBByIdentNumber(identNumber);

  if (serialNumberFound) {
    return res.status(200).json({
      errorMessage: `This serial number ${identNumber} already in  order`,
    });
  }

  const currentOrder = await getOrderDBbyOrderNumber(currentOrderNumber)
  
  if (!currentOrder) {
    return res.status(200).json({
      errorMessage: `in db no order with number ${currentOrderNumber}`,
    });
  }

  const orderSerialNumbersFound = await db
    .select()
    .from(serialNumbers)
    .where(eq(serialNumbers.orderId, currentOrder.id));

  const countAssignedSerialNumbers = orderSerialNumbersFound.length;

  if (countAssignedSerialNumbers >= currentOrder.countItems) {
    return res.status(200).json({
      errorMessage: `Can not add ident ${identNumber} to order ${currentOrder.order} because order is full`,
    });
  }

  const resultScan = await db.insert(scans).values(scanCreate).returning();
  console.log("scan save result", resultScan[0]);

  const resultSerialNumber = await db
    .insert(serialNumbers)
    .values({
      sn: identNumber,
      scanId: resultScan[0].id,
      orderId: currentOrder.id,
      position,
    })
    .returning();

  const newSerialNumber: SerialNumberDB = resultSerialNumber[0];

  const identResult = await getIdentResult({
    serialNumber: newSerialNumber,
    orderDB: currentOrder,
  });

  if(!identResult) {
    return res.status(500).json({
      errorMessage: `Incorrect data`,
    });
  }

  console.log("Ident result", identResult);

  return res.status(200).json(identResult);
};

