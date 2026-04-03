import { IdentResult, OrderDB, SerialNumberDB } from "../../../shared/commonTypes";
import { COMPLETED_STATUS } from "../constants";
import { getIdentResult, getOrderDBbyId, getSerialNumberDBByIdentNumber } from "./helpers";
import { ScanCreate } from "../definitions";
import { db } from ".";
import { orders, scans, serialNumbers, components } from "./schema";
import { eq } from "drizzle-orm";
import { Response } from "express";

type InstallIdentArgs = {
  identNumber: string;
  materials: string;
  parentSN: string;
  res: Response;
};

export const installIdent = async ({identNumber, res, materials, parentSN}: InstallIdentArgs) => {
    const serialNumberDB : SerialNumberDB | null = await getSerialNumberDBByIdentNumber(identNumber);

  if(!serialNumberDB){
    return res.status(200).json({ errorMessage: `This ident  ${identNumber} is not in DB` });
  }

  const identOrderDB: OrderDB | null = await getOrderDBbyId(serialNumberDB.orderId)

  if(!identOrderDB 
    //|| identOrderDB.status !== COMPLETED_STATUS vremenno!!
    || identOrderDB.materials !== materials) {
    return res.status(200).json({ errorMessage: `Can not found ident ${identNumber} with correct materials ${materials}} and status ${COMPLETED_STATUS}`});
  }

  const serialNumbersFound = await db
      .select()
      .from(serialNumbers)
      .where(eq(serialNumbers.sn, parentSN));

  const parentSerialNumber: SerialNumberDB | null = serialNumbersFound?.[0];

  if(!parentSerialNumber) {
     return res.status(200).json({ errorMessage: `This ident  ${parentSN} is not in DB` });
  }

  await db.update(serialNumbers).set({parentId: parentSerialNumber.id}).where(eq(serialNumbers.sn, identNumber));

  const identResult: IdentResult | null =  await getIdentResult({serialNumber: parentSerialNumber, orderDB: null})

  if(!identResult) {
         return res.status(200).json({ errorMessage: `Can not read  SN ${parentSN} from  DB` });
  }

  console.log("---ident", identResult)

  return res.status(200).json(identResult);
}