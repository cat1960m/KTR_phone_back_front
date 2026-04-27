import { ScanCreate } from "../definitions";
import { db } from ".";
import { scans, serialNumberNs } from "./schema";
import { Response } from "express";

import { OrderResultN } from "../../../shared/commonTypes";
import { getIdentResultN } from "./helpers/getIdentResultN";
import { getOrderResultN } from "./helpers/getOrderResultN";
import { getSerialNumberNByIdentNumber } from "./helpers/getSerialNumberNByIdentNumber";

type AssignIdentArgs = {
  identNumber: string;
  currentOrderNumber: string;
  selectedPosition: number;
  scanCreate: ScanCreate;
  res: Response;
};

export const assignIdent = async ({
  identNumber,
  currentOrderNumber,
  selectedPosition,
  scanCreate,
  res,
}: AssignIdentArgs) => {
  const error =  "Can not assign ident to order";
  try {
    const serialNumberFound = await getSerialNumberNByIdentNumber(identNumber);

    if (serialNumberFound) {
      return res
        .status(500)
        .send(`This serial number ${identNumber} already in  order`);
    }

    const currentOrder: OrderResultN | null = await getOrderResultN({
      orderNumber: currentOrderNumber,
      selectedPosition,
    });

    if (!currentOrder) {
      return res
        .status(500)
        .send(`in db no order with number ${currentOrderNumber}`);
    }

    const orderComponentInfoWIthSelectedPosition =
      currentOrder.orderComponentInfoList.find(
        (item) => item.position === selectedPosition,
      );

    // console.log("orderComponentInfoWIthMaterialNumber=", orderComponentInfoWIthSelectedPosition)

    const assignedSNwithSelectedPositionCount =
      currentOrder.assignedSerialNumbers.filter(
        (item) =>
          item.materialNumber ===
          orderComponentInfoWIthSelectedPosition?.materialNumber,
      ).length;

    //  console.log(" assignedSNwithSelectedPositionCount =", assignedSNwithSelectedPositionCount)

    const canBeAssignedToMaterialNumber =
      !!orderComponentInfoWIthSelectedPosition &&
      assignedSNwithSelectedPositionCount <
        orderComponentInfoWIthSelectedPosition.countItems;

    if (!canBeAssignedToMaterialNumber) {
      return res
        .status(500)
        .send(
          `Can not add ident ${identNumber} to selected position ${selectedPosition} because it is full`,
        );
    }

    const resultScan = await db.insert(scans).values(scanCreate).returning();
    //  console.log("scan save result", resultScan[0]);

    const resultSerialNumber = await db
      .insert(serialNumberNs)
      .values({
        sn: identNumber,
        scanId: resultScan[0].id,
        orderId: currentOrder.orderData.id,
        status: currentOrder.orderData.status,
        materialId: orderComponentInfoWIthSelectedPosition.materialId,
      })
      .returning();

    if (!resultSerialNumber.length) {
      return res.status(500).send(error);
    }

    const newSerialNumber = resultSerialNumber[0];

    //  console.log("newSerialNumber=", newSerialNumber)

    const identResult = await getIdentResultN({
      serialNumber: {
        ...newSerialNumber,
        materialNumber: orderComponentInfoWIthSelectedPosition.materialNumber,
        materialDetails: orderComponentInfoWIthSelectedPosition.materialDetails,
      },
    });

    //  console.log("identResult =", identResult)

    if (!identResult) {
      return res.status(500).send(error);
    }

    console.log("assignIdent Ident result =", identResult);

    return res.status(200).json(identResult);
  } catch {
    return res.status(500).send(error);
  }
};
