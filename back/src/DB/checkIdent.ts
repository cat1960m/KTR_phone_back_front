import { ScanCreate } from "../definitions";
import { db } from ".";
import { orders, scans, serialNumbers, components } from "./schema";
import { eq } from "drizzle-orm";
import { Response } from "express";
import {
  IdentResult,
  NewIdentResult,
  SerialNumberDB,
} from "../../../shared/commonTypes";
import { getIdentResult, getSerialNumberDBByIdentNumber } from "./helpers";
type SaveScanIdentArgs = {
  identNumber: string;
  currentOrderNumber: string | null;
  scanData: string;
  res: Response;
  // position: number;
};


export const checkIdent = async ({
  identNumber,
  currentOrderNumber,
  scanData,
  res,
  // position,
}: SaveScanIdentArgs) => {
  console.log("check scan")
  

  const serialNumberFound: SerialNumberDB | null = await getSerialNumberDBByIdentNumber(identNumber);

  if (!serialNumberFound) {
    const newIdentResult: NewIdentResult = {
      newIdentNumber: identNumber,
      identScanData: scanData,
    };

    return res.status(200).json(newIdentResult);
  }

  if (currentOrderNumber) {
    return res.status(200).json({
      errorMessage: `This serial number ${identNumber} already in order`,
    });
  }

  const identResult = await getIdentResult({
    orderDB: null,
    serialNumber: serialNumberFound,
  });

  if (!identResult) {
    return res.status(500).json({
      errorMessage: `Incorrect data`,
    });
  }

  console.log("ident ", identResult)

  return res.status(200).json(identResult);
};
