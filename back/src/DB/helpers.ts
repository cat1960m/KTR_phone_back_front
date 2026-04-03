import { db } from ".";
import { orders, scans, serialNumbers, components } from "./schema";
import { eq } from "drizzle-orm";
import {
  IdentResult,
  OrderResult,
  OrderDB,
  SerialNumberDB,
  SerialNumberChild,
} from "../../../shared/commonTypes";

export const getIdentResult = async ({
  orderDB,
  serialNumber,
}: {
  orderDB: OrderDB | null;
  serialNumber: SerialNumberDB;
}): Promise<IdentResult | null> => {
  let orderDBResult = orderDB;

  if (!orderDB) {
    orderDBResult = await getOrderDBbyId(serialNumber.orderId);
  }

  if (!orderDBResult) {
    return null;
  }

  const orderResult: OrderResult = await getOrderResult(orderDBResult);

  const children: SerialNumberChild[] = await db
    .select({
      id: serialNumbers.id,
      sn: serialNumbers.sn,
      materials: orders.materials,
    })
    .from(serialNumbers)
    .leftJoin(orders, eq(serialNumbers.orderId, orders.id))
    .where(eq(serialNumbers.parentId,  serialNumber.id))

  const identResult: IdentResult = {
    serialNumberDB: serialNumber,
    orderResult,
    children,
  };
  return identResult;
};

export const getOrderResult = async (
  orderDB: OrderDB,
): Promise<OrderResult> => {
  const orderSerialNumbers = await db
    .select()
    .from(serialNumbers)
    .where(eq(serialNumbers.orderId, orderDB.id));

  //const positionList = newOrderSerialNumbersFound.map(item => item.position )

  const componentsDB = await db
    .select()
    .from(components)
    .where(eq(components.orderId, orderDB.id));

  const order: OrderResult = {
    orderDB,
    components: componentsDB,
    serialNumbers: orderSerialNumbers,
  };
  return order;
};

export const getOrderDBbyId = async (
  orderId: number,
): Promise<OrderDB | null> => {
  const ordersFound = await db
    .select()
    .from(orders)
    .where(eq(orders.id, orderId));

  return ordersFound.length ? ordersFound[0] : null;
};

export const getOrderDBbyOrderNumber = async (
  orderNumber: string,
): Promise<OrderDB | null> => {
  const ordersFound = await db
    .select()
    .from(orders)
    .where(eq(orders.order, orderNumber));

  return ordersFound.length ? ordersFound[0] : null;
};

export const getSerialNumberDBByIdentNumber = async (identNumber: string) : Promise<SerialNumberDB | null>=> {
  const serialNumbersFound = await db
    .select()
    .from(serialNumbers)
    .where(eq(serialNumbers.sn, identNumber));

  return  serialNumbersFound.length
    ? serialNumbersFound[0]
    : null;
};
