import { db } from ".";
import {
  orderNs,
  batches,
  orderComponents,
  materials,
  serialNumberNs,
  materialComponentsN,
} from "./schema";
import { eq } from "drizzle-orm";
import {
  OrderResultN,
  SerialNumberN,
  IdentResultN,
  OrderData,
  Batch,
} from "../../../shared/commonTypes";

export const getIdentResultN = async ({
  serialNumber,
}: {
  serialNumber: SerialNumberN;
}): Promise<IdentResultN | null> => {
  const orderResult = await getOrderResultN({
    orderId: serialNumber.orderId,
    materialNumber: serialNumber.materialNumber,
    selectedPosition: null
  });

  if (!orderResult) {
    return null;
  }

  const children = await db
    .select({
      serialNumberId: serialNumberNs.id,
      sn: serialNumberNs.sn,
      materialNumber: materials.number,
    })
    .from(serialNumberNs)
    .leftJoin(materials, eq(serialNumberNs.materialId, materials.id))
    .where(eq(serialNumberNs.parentId, serialNumber.id));



  //console.log("getIdentResultN children", children);

  const orderResultComponents = await db
    .select({
      materialNumber: materials.number,
      materialId: orderComponents.materialId,
    })
    .from(orderComponents)
    .leftJoin(materials, eq(orderComponents.materialId, materials.id))
    .where(eq(orderComponents.orderId, orderResult.orderData.id));

  //console.log("getIdentResultN orderResultComponents", orderResultComponents);

  const serialNumberOrderComponent = orderResultComponents.find(
    (item) => item.materialNumber === serialNumber.materialNumber,
  );
 // console.log(
 //  "getIdentResultN serialNumberOrderComponent",
 //   serialNumberOrderComponent,
 // );

  if (!serialNumberOrderComponent) {
    return null;
  }

  const materialComponentInfoList = await db
    .select({
      materialId: materialComponentsN.materialId,
      materialNumber: materials.number,
      materialDetails: materials.details,
      countItems: materialComponentsN.countItems,
      isBatch: materials.isBatch,
    })
    .from(materialComponentsN)
    .leftJoin(materials, eq(materialComponentsN.materialId, materials.id))
    .where(
      eq(
        materialComponentsN.parentMaterialId,
        serialNumberOrderComponent.materialId,
      ),
    );

  console.log(
    "getIdentResultN materialComponentInfoList",
    materialComponentInfoList,
  );

  const batchesList = await db.select({
batchId: batches.id,
  batchName:batches.name,
  batchCount: batches.count,
  materialNumber: materials.number
  }).from(batches)
    .leftJoin(materials, eq(batches.materialId, materials.id))
    .where(eq(batches.serialNumberId, serialNumber.id));

  const identResult: IdentResultN = {
    serialNumber,
    orderResult,
    children: children.map((child) => ({
      ...child,
      materialNumber: child.materialNumber ?? "",
    })),
    materialComponentInfoList: materialComponentInfoList.map((item) => ({
      ...item,
      materialNumber: item.materialNumber ?? "",
      materialDetails: item.materialDetails ?? "",
      isBatch: item.isBatch ?? false,
    })),
    batches: batchesList.map(item => ({
        ...item,
        materialNumber: item.materialNumber ?? "",
    }))
  };

  console.log("getIdentResultN identResult", identResult);
  return identResult;
};

export const getOrderResultN = async ({
  orderNumber,
  orderId,
  selectedPosition,
  materialNumber,
}: {
  orderNumber?: string;
  orderId?: number;
  selectedPosition: number | null;
  materialNumber?: string;
}): Promise<OrderResultN | null> => {
  let ordersFound = null;

  if (orderNumber) {
    ordersFound = await db
      .select()
      .from(orderNs)
      .where(eq(orderNs.orderNumber, orderNumber));
  } else if (orderId) {
    ordersFound = await db
      .select()
      .from(orderNs)
      .where(eq(orderNs.id, orderId));
  }

  if (!ordersFound?.length) {
    return null;
  }
  const orderFound: OrderData = ordersFound[0];

  //console.log("getOrderResultN orderFound", orderFound);

  const orderComponentsFound = await db
    .select({
      position: orderComponents.position,
      materialId: orderComponents.materialId,
      materialNumber: materials.number,
      materialDetails: materials.details,
      countItems: orderComponents.countItems,
      isBatch: materials.isBatch,
    })
    .from(orderComponents)
    .leftJoin(materials, eq(orderComponents.materialId, materials.id))
    .where(eq(orderComponents.orderId, orderFound.id));

 // console.log("getOrderResultN orderComponentsFound", orderComponentsFound);

  const serialNumbersFound = await db
    .select({
      id: serialNumberNs.id,
      sn: serialNumberNs.sn,

      scanId: serialNumberNs.scanId,
      orderId: serialNumberNs.orderId,
      parentId: serialNumberNs.parentId,
      materialId: serialNumberNs.materialId,
      materialNumber: materials.number,
      materialDetails: materials.details,
      status: serialNumberNs.status,
      customerSN: serialNumberNs.customerSN,
      supplierSN: serialNumberNs.supplierSN
    })
    .from(serialNumberNs)
    .leftJoin(materials, eq(serialNumberNs.materialId, materials.id))
    .where(eq(serialNumberNs.orderId, orderFound.id));

//  console.log("getOrderResultN serialNumbersFound", serialNumbersFound);

  const orderComponentInfoList = orderComponentsFound.map((item) => ({
    ...item,
    materialNumber: item.materialNumber ?? "",
    materialDetails: item.materialDetails ?? "",
    isBatch: item.isBatch ?? false,
  }));

 // console.log("getOrderResultN orderComponentInfoList", orderComponentInfoList);

  const getSelectedPosition = (materialNumber?: string) => {
    return materialNumber
      ? (orderComponentInfoList.find(
          (item) => item.materialNumber === materialNumber,
        )?.position ?? null)
      : selectedPosition;
  };

  const orderResultN: OrderResultN = {
    orderData: orderFound,
    orderComponentInfoList,
    assignedSerialNumbers: serialNumbersFound.map((item) => ({
      ...item,
      materialNumber: item.materialNumber ?? "",
      materialDetails: item.materialDetails ?? "",
    })),
    selectedPosition:
      orderComponentInfoList.length === 1
        ? orderComponentInfoList[0].position
        : getSelectedPosition(materialNumber),
  };
  console.log("getOrderResultN final", orderResultN);

  return orderResultN;
};

export const getSerialNumberNByIdentNumber = async (
  identNumber: string,
): Promise<SerialNumberN | null> => {
  const serialNumbersFound = await db
    .select({
      id: serialNumberNs.id,
      sn: serialNumberNs.sn,
      scanId: serialNumberNs.scanId,
      orderId: serialNumberNs.orderId,
      parentId: serialNumberNs.parentId,
      materialId: serialNumberNs.materialId,
      materialNumber: materials.number,
      materialDetails: materials.details,
      status: serialNumberNs.status,
      customerSN: serialNumberNs.customerSN,
      supplierSN: serialNumberNs.supplierSN
    })
    .from(serialNumberNs)
    .leftJoin(materials, eq(serialNumberNs.materialId, materials.id))
    .where(eq(serialNumberNs.sn, identNumber));

  return serialNumbersFound.length
    ? {
        ...serialNumbersFound[0],
        materialNumber: serialNumbersFound[0].materialNumber ?? "",
        materialDetails: serialNumbersFound[0].materialDetails ?? "",
      }
    : null;
};
