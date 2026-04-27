import { Response } from "express";
import { NewIdentResult, SerialNumberN } from "../../../shared/commonTypes";
import { assignIdent } from "./assignIdent";
import { RequestExt, ScanCreate } from "../definitions";
import { getIdentResultN } from "./helpers/getIdentResultN";
import { getSerialNumberNByIdentNumber } from "./helpers/getSerialNumberNByIdentNumber";
type SaveScanIdentArgs = {
  identNumber: string;
  currentOrderNumber: string | null;
  selectedPosition: number | null;
  scanData: string;
  res: Response;
  user?: string;
};

export const checkIdent = async ({
  identNumber,
  currentOrderNumber,
  selectedPosition,
  scanData,
  res,
  user,
}: SaveScanIdentArgs) => {
  console.log("-check ident");

  const serialNumberFound: SerialNumberN | null =
    await getSerialNumberNByIdentNumber(identNumber);

  if (!serialNumberFound) {
    const newIdentResult: NewIdentResult = {
      newIdentNumber: identNumber,
      identScanData: scanData,
    };

    //  console.log("checkIdent newIdentResult=", newIdentResult);

    if (currentOrderNumber && selectedPosition && user) {
      const scanCreate: ScanCreate = {
        data: scanData,
        details: "",
        email: user,
      };
      await assignIdent({
        currentOrderNumber,
        identNumber,
        selectedPosition: selectedPosition,
        scanCreate,
        res,
      });
      return;
    }

    return res.status(200).json(newIdentResult);
  }

  if (currentOrderNumber) {
    return res
      .status(500)
      .send(`This serial number ${identNumber} already in order!`);
  }

  const identResult = await getIdentResultN({
    serialNumber: serialNumberFound,
  });

  if (!identResult) {
    return res.status(500).send(`Incorrect data`);
  }

  console.log("check ident ", identResult);

  return res.status(200).json(identResult);
};
