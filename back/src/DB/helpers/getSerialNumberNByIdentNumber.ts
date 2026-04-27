import { db } from "..";
import {
  materials,
  serialNumberNs,
} from "../schema";
import { eq, sql } from "drizzle-orm";
import {
  SerialNumberN,
} from "../../../../shared/commonTypes";
import { alias } from "drizzle-orm/pg-core";



export const getSerialNumberNByIdentNumber = async (
  identNumber: string,
): Promise<SerialNumberN | null> => {
  const parent = alias(serialNumberNs, "parent");
  const [serialNumberFound] = await db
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
    .where(eq(serialNumberNs.sn, identNumber));

  return serialNumberFound ?? null
};