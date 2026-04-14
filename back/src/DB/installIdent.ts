import { COMPLETED_STATUS, INSTALLED_STATUS } from "../constants";
import {
  getIdentResultN,
  getOrderResultN,
  getSerialNumberNByIdentNumber,
} from "./helpers";
import { db } from ".";
import { serialNumberNs, materials, materialComponentsN } from "./schema";
import { eq } from "drizzle-orm";
import { Response } from "express";
import { IdentResultN, SerialNumberN } from "../../../shared/commonTypes";

type InstallIdentArgs = {
  identNumber: string;
  materialNumber?: string;
  sn: string;
  res: Response;
};

export const installIdent = async ({
  identNumber,
  res,
  materialNumber,
  sn,
}: InstallIdentArgs) => {
  const errorJson = { errorMessage: "Can not read ident from DB" };
  try {
    const serialNumberFromScan: SerialNumberN | null =
      await getSerialNumberNByIdentNumber(identNumber);

    let childSerialNumberN: SerialNumberN | null = null;
    let parentSerialNumberN: SerialNumberN | null = null;
    //

    if (!!materialNumber) {
      childSerialNumberN = serialNumberFromScan;
      parentSerialNumberN = await getSerialNumberNByIdentNumber(sn);
    } else {
      parentSerialNumberN = serialNumberFromScan;
      childSerialNumberN = await getSerialNumberNByIdentNumber(sn);
    }

    if (!childSerialNumberN || !parentSerialNumberN) {
      return res.status(500).json(errorJson);
    }

    if (childSerialNumberN.status !== COMPLETED_STATUS) {
      return res.status(200).json({
        errorMessage: `The status  ${childSerialNumberN.status} is incorrect`,
      });
    }

    if (
      parentSerialNumberN.status === COMPLETED_STATUS ||
      parentSerialNumberN.status === INSTALLED_STATUS
    ) {
      return res.status(200).json({
        errorMessage: `The status  ${parentSerialNumberN.status} is incorrect`,
      });
    }

    let materialNumberChild = childSerialNumberN.materialNumber;
    if (materialNumber && materialNumberChild !== materialNumber) {
      return res.status(200).json({
        errorMessage: `The material number  ${materialNumber} is not equal to sn material number ${materialNumberChild}`,
      });
    }

    const parentIdentResult = await getIdentResultN({
      serialNumber: parentSerialNumberN,
    });

    const childrenMaterialNumbers =
      parentIdentResult?.materialComponentInfoList.map(
        (item) => item.materialNumber,
      );

    if (!childrenMaterialNumbers?.includes(childSerialNumberN.materialNumber)) {
      return res.status(200).json({
        errorMessage: `The serial number  ${parentSerialNumberN.sn} has not child material number ${childSerialNumberN.materialNumber}`,
      });
    }

    await db
      .update(serialNumberNs)
      .set({ parentId: parentSerialNumberN.id, status: INSTALLED_STATUS })
      .where(eq(serialNumberNs.sn, childSerialNumberN.sn));

    const identResult: IdentResultN | null = await getIdentResultN({
      serialNumber: parentSerialNumberN,
    });

    if (!identResult) {
      return res.status(500).json(errorJson);
    }

    console.log("---ident", identResult);

    return res.status(200).json(identResult);
  } catch {
    return res.status(500).json(errorJson);
  }
};
