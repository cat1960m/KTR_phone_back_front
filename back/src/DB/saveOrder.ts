import {
  OrderFromScan,
  OrderResult,
  ScanCreate,
} from "../definitions";
import { db } from "../DB";
import { orders, scans, serialNumbers } from "./schema";
import { eq } from "drizzle-orm";
import { orderSchema } from "../validators/scan";
import { Response } from "express";

type Props = {
  ob: Record<string, string>;
  currentOrderNumber: string | null;
  scanCreate: ScanCreate;
  res: Response;
  scanData: string;
}

export const saveOrder = async ({
  ob,
  currentOrderNumber,
  scanCreate,
  res,
}: Props) => {
  const parseOrder = orderSchema.safeParse(ob);

  if (!parseOrder.success) {
    console.log(("my validation order"))

    return res.status(200).json({
      errorMessage: "Incorrect order format",
    });
  }

  const count =  parseInt(parseOrder.data.count);

  const order: OrderFromScan = {
    ...parseOrder.data,
    count,
  }

  console.log("count", count, order, ob);

  const {order:orderNumber} = order;

  const ordersFound = await db
    .select()
    .from(orders)
    .where(eq(orders.number, orderNumber));
  const orderFound = ordersFound.length ? ordersFound[0] : null;

  if (orderFound) {
    const positionList = await db
      .select({ position: serialNumbers.position })
      .from(serialNumbers)
      .where(eq(serialNumbers.orderId, orderFound.id));

    const countAssignedSerialNumbers = positionList.length;

    if (orderFound.number !== currentOrderNumber && currentOrderNumber) {
      //switch to other existing order

      const orderResult: OrderResult = {
        resultOrder: orderFound,
        assignedSerialNumberPositions: positionList.map(
          (item) => item.position,
        ),
        isIdentAddedToOrder: false,
        errorMessage: `Swith to other order ${orderFound.number}`,
      };

      console.log("exists order save result", orderResult);

      return res.status(200).json(orderResult);
    }

    let isIdentAddedToOrder = false;
    let errorMessage = "";

    const orderResult: OrderResult = {
      resultOrder: orderFound,
      assignedSerialNumberPositions: positionList.map((item) => item.position),
      isIdentAddedToOrder,
      errorMessage,
    };

    return res.status(200).json(orderResult);
  } else {
    const resultScanOrder = await db
      .insert(scans)
      .values(scanCreate)
      .returning();
    console.log("scan save result", resultScanOrder[0]);

    const resultOrder = await db
      .insert(orders)
      .values({
        number: order.order,
        details: order.description,
        materials: order.material,
        countItems: order.count,
        scanId: resultScanOrder[0].id,
      })
      .returning();
    console.log("new order save result", resultOrder[0]);
    let assignedSerialNumberPositions: number[] = [];
    let isIdentAddedToOrder = false;

    const orderResult: OrderResult = {
      resultOrder: resultOrder[0],
      assignedSerialNumberPositions,
      isIdentAddedToOrder,
      errorMessage: "",
    };

    return res.status(200).json(orderResult);
  }
};

/* const addNewIdentResult = async ({
  newIdentResult,
  email,
  orderId,
  position,
}: {
  newIdentResult: NewIdentResult;
  email: string;
  orderId: number;
  position: number;
}) => {
  const resultScanIdent = await db
    .insert(scans)
    .values({ email, data: newIdentResult.identScanData })
    .returning();
  const newSerialNumber = await db
    .insert(serialNumbers)
    .values({
      sn: newIdentResult.newIdentNumber,
      scanId: resultScanIdent[0].id,
      orderId,
      position,
    })
    .returning();

  return newSerialNumber;
};
 */