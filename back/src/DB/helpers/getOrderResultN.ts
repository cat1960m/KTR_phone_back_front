import { db } from "..";
import {
  orderNs,
  orderComponents,
  materials,
  serialNumberNs,
  materialComponentsN,
  testGroups,
  tests,
  testResults,
  testOrderResults,
} from "../schema";
import { and, eq, inArray, sql } from "drizzle-orm";
import {
  OrderResultN,
  OrderData,
  SerialNumberViewData,
  SerialNumberN,
} from "../../../../shared/commonTypes";
import { alias } from "drizzle-orm/pg-core";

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

  const orderComponentInfoList = await db
    .select({
      position: orderComponents.position,
      materialId: orderComponents.materialId,
      materialNumber: sql<string>`COALESCE(${materials.number}, '')`,
      materialDetails: sql<string>`COALESCE(${materials.details}, '')`,
      countItems: orderComponents.countItems,
      isBatch: sql<boolean>`COALESCE(${materials.isBatch}, false)`,
    })
    .from(orderComponents)
    .leftJoin(materials, eq(orderComponents.materialId, materials.id))
    .where(eq(orderComponents.orderId, orderFound.id));

  // console.log("getOrderResultN orderComponentsFound", orderComponentsFound);
  const parent = alias(serialNumberNs, "parent");

  const orderSerialNumbers = await db
    .select({
      id: serialNumberNs.id,
      sn: serialNumberNs.sn,

      scanId: serialNumberNs.scanId,
      orderId: serialNumberNs.orderId,
      parentId: serialNumberNs.parentId,
      parentSn: parent.sn,
      materialId: serialNumberNs.materialId,
      materialNumber: sql<string>`COALESCE(${materials.number}, '')`,
      materialDetails: sql<string>`COALESCE(${materials.details}, '')`,
      status: serialNumberNs.status,
      customerSN: serialNumberNs.customerSN,
      supplierSN: serialNumberNs.supplierSN,
    })
    .from(serialNumberNs)
    .leftJoin(materials, eq(serialNumberNs.materialId, materials.id))
    .leftJoin(parent, eq(parent.id, serialNumberNs.parentId))
    .where(eq(serialNumberNs.orderId, orderFound.id));


  //  console.log("getOrderResultN serialNumbersFound", serialNumbersFound);

  // console.log("getOrderResultN orderComponentInfoList", orderComponentInfoList);

  const getSelectedPosition = (materialNumber?: string) => {
    return materialNumber
      ? (orderComponentInfoList.find(
          (item) => item.materialNumber === materialNumber,
        )?.position ?? null)
      : selectedPosition;
  };

  const serialNumberViewDataList = await Promise.all(
    orderSerialNumbers.map((item) => getSerialNumberViewData(item)),
  );

  const orderResultN: OrderResultN = {
    orderData: orderFound,
    orderComponentInfoList,
    assignedSerialNumbers: orderSerialNumbers,
    selectedPosition:
      orderComponentInfoList.length === 1
        ? orderComponentInfoList[0].position
        : getSelectedPosition(materialNumber),
    serialNumberViewDataList,
  };
  console.log("getOrderResultN final", orderResultN);

  return orderResultN;
};

const getSerialNumberViewData = async (
  serialNumber: SerialNumberN,
): Promise<SerialNumberViewData> => {
  const installedSNList = await db
    .select({ sn: serialNumberNs.sn })
    .from(serialNumberNs)
    .where(eq(serialNumberNs.parentId, serialNumber.id));

  const materialComponentsList = await db
    .select({
      countItems: materialComponentsN.countItems,
    })
    .from(materialComponentsN)
    .leftJoin(materials, eq(materials.id, materialComponentsN.materialId))
    .where(
      and(
        eq(materialComponentsN.parentMaterialId, serialNumber.materialId),
        eq(materials.isBatch, false),
      ),
    );

  const testList = await db
    .select({ testId: tests.id })
    .from(tests)
    .leftJoin(testGroups, eq(tests.testGroupId, testGroups.id))
    .where(eq(testGroups.materialId, serialNumber.materialId));

  const testResultList = await db
    .select({ testResultId: testResults.id })
    .from(testResults)
    .where(eq(testResults.serialNumberId, serialNumber.id));

  const testOrderResultList = await db
    .select()
    .from(testOrderResults)
    .where(
      and(
        eq(testOrderResults.orderId, serialNumber.orderId),
        eq(testOrderResults.materialId, serialNumber.materialId),
      ),
    );

  return {
    sn: serialNumber.sn,
    materialNumber: serialNumber.materialNumber,
    installedSnCount: installedSNList.length,
    installedSnNeeded: materialComponentsList.reduce((sum, current) => {
      return sum + current.countItems;
    }, 0),
    testResultCount: testResultList.length + testOrderResultList.length,
    testResultNeeded: testList.length,
  };
};
