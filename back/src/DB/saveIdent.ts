import {
  NewIdentResult,
  IdentResult,
  Order,
  SerialNumber,
  ScanCreate,
} from "../definitions";
import { db } from "../DB";
import { orders, scans, serialNumbers } from "./schema";
import { eq } from "drizzle-orm";
import { Response } from "express";
type  SaveScanIdentArgs  = {
  identNumber: string;
  currentOrderNumber: string | null;
  scanCreate: ScanCreate;
  res: Response;
  scanData: string;
  position: number;
}

const responseIdent = async ({
  res,
  serialNumber,
  isIdentAddedToOrder,
  errorMessage,
}: {
  res: Response;
  serialNumber: SerialNumber;
  isIdentAddedToOrder: boolean;
  errorMessage: string;
}) => {
  const positionList = serialNumber.orderId
    ? await db
        .select({position: serialNumbers.position})
        .from(serialNumbers)
        .where(eq(serialNumbers.orderId, serialNumber.orderId))
    : [];

  const ordersFound: Order[] = serialNumber.orderId
    ? await db.select().from(orders).where(eq(orders.id, serialNumber.orderId))
    : [];

  const identResult: IdentResult = {
    resultSerialNumber: serialNumber,
    resultOrder: ordersFound[0],
    assignedSerialNumberPositions: positionList.map(item => item.position),
    isIdentAddedToOrder,
    errorMessage,
  };

  console.log("Ident result", identResult)

  return res.status(200).json(identResult);
};

export const saveIdent = async ({
  identNumber,
  currentOrderNumber,
  scanCreate,
  res,
  scanData,
  position
}: SaveScanIdentArgs) => {
  const currentOrders = currentOrderNumber
    ? await db
        .select()
        .from(orders)
        .where(eq(orders.number, currentOrderNumber))
    : [];
  const currentOrder = currentOrders.length ? currentOrders[0] : null;

  if (currentOrderNumber && !currentOrder) {
    return res
      .status(400)
      .json({ error: `in db no order with number ${currentOrderNumber}` });
  }

  const identsFound = await db
    .select()
    .from(serialNumbers)
    .where(eq(serialNumbers.sn, identNumber));

  const identFound = identsFound.length ? identsFound[0] : null;

  if (identFound) {
    let errorMessage = "";
    if (currentOrder && currentOrder.id !== identFound.orderId) {
      errorMessage = `This serial number ${identNumber} already in other order`;
    }

    return responseIdent({
      res,
      serialNumber: identFound,
      isIdentAddedToOrder: false,
      errorMessage,
    });
  } else {
    if (!currentOrder) {
      const newIdentResult: NewIdentResult = {
        newIdentNumber: identNumber,
        identScanData: scanData,
        errorMessage: "",
      };

      return res.status(200).json(newIdentResult);
    }

    const identList = await db
      .select()
      .from(serialNumbers)
      .where(eq(serialNumbers.orderId, currentOrder.id));

    const countAssignedSerialNumbers = identList.length;

    if (countAssignedSerialNumbers >= currentOrder.countItems) {
      const errorMessage = `Can not add ident ${identNumber} to order ${currentOrder.number} because order is full`;
      const newIdentResult: NewIdentResult = {
        newIdentNumber: identNumber,
        identScanData: scanData,
        errorMessage,
      };

      return res.status(200).json(newIdentResult);
    } else {
      const resultScan = await db.insert(scans).values(scanCreate).returning();
      console.log("scan save result", resultScan[0]);

      const resultSerialNumber = await db
        .insert(serialNumbers)
        .values({
          sn: identNumber,
          scanId: resultScan[0].id,
          orderId: currentOrder.id,
          position
        })
        .returning();
      console.log("serial number save result", resultSerialNumber[0]);
      return responseIdent({
        res,
        serialNumber: resultSerialNumber[0],
        isIdentAddedToOrder: true,
        errorMessage: "",
      });
    }
  }
};
