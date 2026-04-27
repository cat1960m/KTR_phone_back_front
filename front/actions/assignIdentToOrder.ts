import { getOrderResult, getSerialNumberResult, isScanResponseCorrect } from "../helpers/utils";
import { IdentAssignBodyN, IdentResultN, ScanResult } from "../../shared/commonTypes";

import { sendIdentAssign } from "./sendIdentAssign";

export const assignIdentToOrder = async ({
  setErrorMessage,
  setIdentAssignedNumber,
  setFirstScanResult,
  firstScanResult,
  identAssignBody,
}: {
  setErrorMessage: (val: string) => void;
  setIdentAssignedNumber: (Data: string) => void;
  setFirstScanResult: (data: ScanResult) => void;
  firstScanResult: ScanResult;
  identAssignBody: IdentAssignBodyN;
}) => {
  const responseScanData: ScanResult | null = await sendIdentAssign({
    identAssignBody,
    setErrorMessage,
  });
  console.log("======assignIdentToOrder responseScanData", responseScanData);

  if (isScanResponseCorrect(responseScanData, setErrorMessage)) {
    //clearNotAssignedPositions();
   // setErrorMessage(responseScanData.errorMessage);

    const serialNumberResult: IdentResultN | null =
      getSerialNumberResult(responseScanData);

    if (serialNumberResult) {
      setIdentAssignedNumber(serialNumberResult.serialNumber.sn);
      const firstOrderResult = getOrderResult(firstScanResult);

      if (firstOrderResult) {
        // if we Start Scan from Order - renew it
         setFirstScanResult(serialNumberResult.orderResult);
      }
    }
  }
};
