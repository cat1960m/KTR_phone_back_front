import { db } from "..";
import {
  batches,
  materials,
  serialNumberNs,
  materialComponentsN,
  testGroups,
  tests,
  testResults,
  testOrderResults,
} from "../schema";
import { and, eq, sql } from "drizzle-orm";
import {
  SerialNumberN,
  IdentResultN,
  TestGroup,
  Test,
  SerialNumberChildN,
  MaterialComponentInfo,
  Batch,
  TestDB,
} from "../../../../shared/commonTypes";
import { getOrderResultN } from "./getOrderResultN";

export const getIdentResultN = async ({
  serialNumber,
}: {
  serialNumber: SerialNumberN;
}): Promise<IdentResultN | null> => {
  const orderResult = await getOrderResultN({
    orderId: serialNumber.orderId,
    materialNumber: serialNumber.materialNumber,
    selectedPosition: null,
  });

  if (!orderResult) {
    return null;
  }

  const countNeeded =
    orderResult.orderComponentInfoList.find(
      (item) => item.materialId === serialNumber.materialId,
    )?.countItems ?? 0;

  
  const children = await getChildren(serialNumber);

  const materialComponentInfoList =
    await getMaterialComponentList(serialNumber);

  const batches = await getBatchesList(serialNumber);

  const testGroupList = await getTestGroupList(serialNumber, countNeeded);

  const identResult: IdentResultN = {
    serialNumber,
    orderResult,
    children,
    materialComponentInfoList,
    batches,
    testGroups: testGroupList,
  };

  console.log("getIdentResultN identResult", identResult);
  return identResult;
};

const getChildren = async (
  serialNumber: SerialNumberN,
): Promise<SerialNumberChildN[]> => {
  const children: SerialNumberChildN[] = await db
    .select({
      serialNumberId: serialNumberNs.id,
      sn: serialNumberNs.sn,
      materialNumber: sql<string>`COALESCE(${materials.number}, '')`,
    })
    .from(serialNumberNs)
    .leftJoin(materials, eq(serialNumberNs.materialId, materials.id))
    .where(eq(serialNumberNs.parentId, serialNumber.id));

  return children;
};

const getMaterialComponentList = async (
  serialNumber: SerialNumberN,
): Promise<MaterialComponentInfo[]> => {
  const materialComponentInfoList: MaterialComponentInfo[] = await db
    .select({
      materialId: materialComponentsN.materialId,
      materialNumber: sql<string>`COALESCE(${materials.number}, '')`,
      materialDetails: sql<string>`COALESCE(${materials.details}, '')`,
      countItems: materialComponentsN.countItems,
      isBatch: sql<boolean>`COALESCE(${materials.isBatch}, false)`,
    })
    .from(materialComponentsN)
    .leftJoin(materials, eq(materialComponentsN.materialId, materials.id))
    .where(eq(materialComponentsN.parentMaterialId, serialNumber.materialId));

  return materialComponentInfoList;
};

const getBatchesList = async (
  serialNumber: SerialNumberN,
): Promise<Batch[]> => {
  const batchesList: Batch[] = await db
    .select({
      batchId: batches.id,
      batchName: batches.name,
      batchCount: batches.count,
      materialNumber: sql<string>`COALESCE(${materials.number}, '')`,
    })
    .from(batches)
    .leftJoin(materials, eq(batches.materialId, materials.id))
    .where(eq(batches.serialNumberId, serialNumber.id));

  return batchesList;
};

const getCountTestResults = async (
  serialNumber: SerialNumberN,
  testId: number,
): Promise<number> => {
  const resultsAllTests = await db
    .select({
      sn: serialNumberNs.sn,
      value: testResults.value,
      testId: testResults.testId,
      orderId: serialNumberNs.orderId,
    })
    .from(serialNumberNs)
    .leftJoin(testResults, eq(testResults.serialNumberId, serialNumberNs.id))
    .where(
      and(
        eq(serialNumberNs.orderId, serialNumber.orderId),
        eq(serialNumberNs.materialId, serialNumber.materialId),
        eq(testResults.testId, testId),
      ),
    );

  return resultsAllTests.length;
};

const getTestValue = async (
  testData: TestDB,
  serialNumber: SerialNumberN,
  countNeeded: number,
) => {
  const table = testData.isOrder ? testOrderResults : testResults;
  const idColumn = testData.isOrder
    ? testOrderResults.orderId
    : testResults.serialNumberId;
  const idValue = testData.isOrder ? serialNumber.orderId : serialNumber.id;

  const [firstResult] = await db
    .select()
    .from(table)
    .where(and(eq(idColumn, idValue), eq(table.testId, testData.id)));

  const testResultsCount = testData.isOrder
    ? 0
    : await getCountTestResults(serialNumber, testData.id);

  return {
    ...testData,
    comments: firstResult?.comments ?? "",
    value: firstResult?.value ?? null,
    isOk: firstResult?.isOk ?? null,
    sample: testData.isOrder ? null : `${testResultsCount}/${countNeeded}`,
  } as Test;
};

const getTestGroupList = async (
  serialNumber: SerialNumberN,
  countNeeded: number,
): Promise<TestGroup[]> => {
  const groups = await db
    .select()
    .from(testGroups)
    .where(eq(testGroups.materialId, serialNumber.materialId));

  return Promise.all(
    groups.map(async (group) => {
      const groupTestsData: TestDB[] = await db
        .select()
        .from(tests)
        .where(eq(tests.testGroupId, group.id));

      const testsList = await Promise.all(
        groupTestsData.map(
          async (testData) =>
            await getTestValue(testData, serialNumber, countNeeded),
        ),
      );

      return {
        id: group.id,
        name: group.name,
        isMain: group.isMain,
        materialNumber: serialNumber.materialNumber,
        tests: testsList,
      } as TestGroup;
    }),
  );
};
