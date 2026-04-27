import { db } from "..";
import { materials, testGroups, tests } from "../schema";
import {  eq } from "drizzle-orm";
import { ComponentN } from "../../definitions";

export const getMaterialId = async (
  component: ComponentN,
): Promise<number | null> => {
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
      if (materialId) {
        addTests(materialId);
      }
    } else {
      materialId = foundMaterial[0].id;
    }

    return materialId;
  } catch {
    return null;
  }
};

const addTests = async (materialId: number) => {
  const groupCount = 13;
  for (let i = 0; i < groupCount; i++) {
    const groups = await db
      .insert(testGroups)
      .values({
        name: i === 0 ? "Main inspections" : `Additional inspections ${i}`,
        isMain: i === 0,
        materialId,
      })
      .returning();

    const testsCount = i == 0 ? 4 : 13;

    for (let j = 0; j < testsCount; j++) {
      const isOkOnly = j % 3 === 1;
      await db
        .insert(tests)
        .values({
          name: `inspection ${j}`,
          units: j === 0 ? "gmm" : "",
          isOrder: j % 2 === 0,
          minValue: isOkOnly ? null : 0,
          maxValue: isOkOnly ? null : 222,
          isOkOnly,
          testGroupId: groups[0].id,
        })
        .returning();
    }
  }
};
