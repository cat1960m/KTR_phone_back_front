import { ComponentN,  ScanCreate } from "../definitions";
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
import { getOrderResultN } from "./helpers";
import { parseScanObjectNew } from "../utils/common";
import { assignIdent } from "./assignIdent";

type Props = {
  scanTrimData: string;
  scanCreate: ScanCreate;
  res: Response;
  scanCreateIdent?: ScanCreate;
  newIdentNumber?: string;
};

const getMaterialId = async (component: ComponentN): Promise<number | null> => {
  try {
    let materialId: number | null = null;

    const foundMaterial = await db
      .select()
      .from(materials)
      .where(eq(materials.number, component.materialNumber));
    if (!foundMaterial.length) {
      const material = await db
        .insert(materials)
        .values({
          number: component.materialNumber,
          details: component.materialDetails,
          isBatch: component.isBatch,
        })
        .returning();
      materialId = material[0].id;
    } else {
      materialId = foundMaterial[0].id;
    }

    return materialId;
  } catch {
    return null;
  }
};

export const saveOrder = async ({
  scanTrimData,
  scanCreate,
  res,
  scanCreateIdent,
  newIdentNumber,
}: Props) => {
  const errorJson = { errorMessage: "Can not add order to DB" };

  try {
    const orderFromScan = parseScanObjectNew(scanTrimData);
    if (!orderFromScan) {
      return res.status(200).json({ errorMessage: "Incorrect type data order" });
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
        return res.status(500).json(errorJson);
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
        return res.status(500).json(errorJson);
      }

      for (let i = 0; i < orderFromScan.items.length; i++) {
        const item = orderFromScan.items[i];
        const main: ComponentN = item.main;
        const position = item.position;
        const children: ComponentN[] = item.children;
        let parentMaterialId: number | null = await getMaterialId(main);

        if (!parentMaterialId) {
          return res.status(500).json(errorJson);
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
            return res.status(500).json(errorJson);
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
        selectedPosition: null
      });

      if (!newOrderResultN) {
        return res.status(500).json(errorJson);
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

    console.log("save order - orderResultN", orderResultN)

    return res.status(200).json(orderResultN);
  } catch {
    return res.status(500).json(errorJson);
  }
};
