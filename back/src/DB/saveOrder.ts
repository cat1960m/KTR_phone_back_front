import {
  OrderFromScan,
  ScanCreate,
} from "../definitions";
import { db } from "../DB";
import { orders, scans, serialNumbers, components } from "./schema";
import { eq } from "drizzle-orm";
import { Response } from "express";
import { OrderResult,  OrderDB} from "../../../shared/commonTypes";
import { getOrderDBbyOrderNumber, getOrderResult } from "./helpers";

type Props = {
  orderFromScan: OrderFromScan
  scanCreate: ScanCreate;
  res: Response;
}

export const saveOrder = async ({
  orderFromScan,
  scanCreate,
  res,
}: Props) => {
  

  const {order:orderNumber} = orderFromScan;

    const orderFound: OrderDB | null = await getOrderDBbyOrderNumber(orderNumber)

  if (orderFound) {
    const orderResult = await getOrderResult(orderFound)

    return res.status(200).json(orderResult);
  } else {
    const resultScanOrder = await db
      .insert(scans)
      .values(scanCreate)
      .returning();
    console.log("scan save result", resultScanOrder[0]);

    if(!resultScanOrder) {
      return res.status(500).json("Can not add order toDB");
    }

    const resultOrder: OrderDB[] = await db
      .insert(orders)
      .values({
        order: orderFromScan.order,
        details: orderFromScan.details,
        materials: orderFromScan.materials,
        countItems: orderFromScan.countItems,
        isProduction: orderFromScan.isProduction,
        status: orderFromScan.isProduction ? "in progress" : "open",
        scanId: resultScanOrder[0].id,
      })
      .returning();

    const orderDB = resultOrder.length? resultOrder[0]: null;

    if(!orderDB){
      return res.status(500).json("Can not add order toDB");
    }

      const promises :Promise<any>[] = [];
      
      for(let i=0; i< orderFromScan.components.length; i++) {
        const component = orderFromScan.components[i];
       
        await db
          .insert(components)
          .values({
            details: component.details,
            materials: component.materials,
            countItems: component.countItems,
            isBatch: component.isBatch,
            orderId: resultOrder[0].id
           })
       }
       await Promise.all(promises);

    console.log("new order save result", resultOrder[0]);

    const orderResult: OrderResult = await getOrderResult(orderDB)

    return res.status(200).json(orderResult);
  }
};
