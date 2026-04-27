import { ComponentN, ScanCreate } from "../definitions";
import { db } from "../DB";
import {
  scans,
  orderNs,
  orderComponents,
  materials,
  materialComponentsN,
} from "./schema";
import { eq } from "drizzle-orm";
import { Response } from "express";
import { OrderResultN } from "../../../shared/commonTypes";
import { getMaterialId } from "./helpers/getMaterialId";
import { parseScanObjectNew } from "../utils/common";
import { assignIdent } from "./assignIdent";
import { getOrderResultN } from "./helpers/getOrderResultN";

type Props = {
  scanTrimData: string;
  scanCreate: ScanCreate;
  res: Response;
  scanCreateIdent?: ScanCreate;
  newIdentNumber?: string;
};

export const saveOrder = async ({
  scanTrimData,
  scanCreate,
  res,
  scanCreateIdent,
  newIdentNumber,
}: Props) => {
  const errorMessage = "Can not add order to DB";

  try {
    const orderFromScan = parseScanObjectNew(scanTrimData);
    if (!orderFromScan) {
      return res
        .status(500)
        .send("Incorrect  order data" );
    }

    if (!orderFromScan.items.length) {
      console.log("orderFromScan", orderFromScan);
      let orderResultN: OrderResultN | null = await getOrderResultN({
        orderNumber: orderFromScan.orderNumber,
        selectedPosition: null,
      });

      if (!orderResultN) {
        return res.status(500).send(`there is no order with number ${orderFromScan.orderNumber}`);
      } else if (
        orderResultN.orderData.isProduction !== orderFromScan.isProduction
      ) {
        console.log("orderFromScan incorrect type");
        return res
          .status(500)
          .send("order type is incorrect" );
      } else {
        return res.status(200).json(orderResultN);
      }
    }

    console.log("orderFromScan", orderFromScan);
    const { orderNumber } = orderFromScan;

    let orderResultN: OrderResultN | null = await getOrderResultN({
      orderNumber,
      selectedPosition: null,
    });

    if (!orderResultN) {
      const resultScanOrder = await db
        .insert(scans)
        .values(scanCreate)
        .returning();
      //  console.log("scan save result", resultScanOrder[0]);

      if (!resultScanOrder) {
        return res.status(500).send(errorMessage);
      }

      const resultOrder = await db
        .insert(orderNs)
        .values({
          orderNumber: orderFromScan.orderNumber,
          isProduction: orderFromScan.isProduction,
          status: orderFromScan.status, //isProduction ? "in progress" : "open",
          scanId: resultScanOrder[0].id,
        })
        .returning();

      const orderDB = resultOrder.length ? resultOrder[0] : null;

      if (!orderDB) {
        return res.status(500).send(errorMessage);
      }

      for (let i = 0; i < orderFromScan.items.length; i++) {
        const item = orderFromScan.items[i];
        const main: ComponentN = item.main;
        const position = item.position;
        const children: ComponentN[] = item.children;
        let parentMaterialId: number | null = await getMaterialId(main);

        if (!parentMaterialId) {
          return res.status(500).send(errorMessage);
        }

        await db.insert(orderComponents).values({
          position: position,
          materialId: parentMaterialId,
          countItems: main.countItems,
          orderId: orderDB.id,
        });

        //   console.log("add order i=", i, "children.length=", children.length);

        for (let j = 0; j < children.length; j++) {
          const child = children[j];
          let childMaterialId: number | null = await getMaterialId(child);

          if (!childMaterialId) {
            return res.status(500).send(errorMessage);
          }

          await db.insert(materialComponentsN).values({
            materialId: childMaterialId,
            countItems: child.countItems,
            parentMaterialId,
          });
        }
      }

      //   console.log("new order save result", resultOrder[0]);

      const newOrderResultN: OrderResultN | null = await getOrderResultN({
        orderNumber,
        selectedPosition: null,
      });

      if (!newOrderResultN) {
        return res.status(500).send(errorMessage);
      }

      //     console.log("save order newOrderResultN=", newOrderResultN);
      orderResultN = newOrderResultN;
    }

    if (
      newIdentNumber &&
      scanCreateIdent &&
      orderResultN.orderComponentInfoList.length === 1
    ) {
      await assignIdent({
        identNumber: newIdentNumber,
        currentOrderNumber: orderResultN.orderData.orderNumber,
        scanCreate: scanCreateIdent,
        res,
        selectedPosition: orderResultN.orderComponentInfoList[0].position,
      });
      return;
    }

    console.log("save order - orderResultN", orderResultN);

    return res.status(200).json(orderResultN);
  } catch {
    return res.status(500).send(errorMessage);
  }
};
