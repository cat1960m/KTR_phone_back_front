import { getOrderResult, getSerialNumberResult, isScanResponseCorrect } from "../helpers/utils";
import { IdentAssignBody, IdentResult, ScanResult } from "../../shared/commonTypes";

import { sendIdentAssign } from "./sendIdentAssign";

export const assignIdentToOrder = async ({
  setErrorMessage,
  clearNotAssignedPositions,
  setIdentAssignedNumber,
  setFirstScanResult,
  firstScanResult,
  identAssignBody,
}: {
  setErrorMessage: (val: string) => void;
  clearNotAssignedPositions: () => void;
  setIdentAssignedNumber: (Data: string) => void;
  setFirstScanResult: (data: ScanResult) => void;
  firstScanResult: ScanResult;
  identAssignBody: IdentAssignBody;
}) => {
  const responseScanData: ScanResult | null = await sendIdentAssign({
    identAssignBody,
    setErrorMessage,
  });
  console.log("======responseScanData", responseScanData);

  if (isScanResponseCorrect(responseScanData, setErrorMessage)) {
    clearNotAssignedPositions();
   // setErrorMessage(responseScanData.errorMessage);

    const serialNumberResult: IdentResult | null =
      getSerialNumberResult(responseScanData);

    if (serialNumberResult) {
      setIdentAssignedNumber(serialNumberResult.serialNumberDB.sn);
      const firstOrderResult = getOrderResult(firstScanResult);

      if (firstOrderResult) {
        // if we Start Scan from Order - renew it
         setFirstScanResult(serialNumberResult.orderResult);
      }
    }
  }
};
