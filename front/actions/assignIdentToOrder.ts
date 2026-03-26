import { getOrderResult, getSerialNumberResult, isScanResponseCorrect } from "../helpers/utils";
import { IdentResult, ScanBody, ScanResult } from "../../shared/commonTypes";

import { sendScan } from "./sendScan";

export const assignIdentToOrder = async ({
  setErrorMessage,
  clearNotAssignedPositions,
  setIdentAssignedNumber,
  setFirstScanResult,
  firstScanResult,
  scaBody,
}: {
  setErrorMessage: (val: string) => void;
  clearNotAssignedPositions: () => void;
  setIdentAssignedNumber: (Data: string) => void;
  setFirstScanResult: (data: ScanResult) => void;
  firstScanResult: ScanResult;
  scaBody: ScanBody;
}) => {
  const responseScanData: ScanResult | null = await sendScan({
    scaBody,
    setErrorMessage,
  });
  console.log("======responseScanData", responseScanData);

  if (isScanResponseCorrect(responseScanData)) {
    clearNotAssignedPositions();
   // setErrorMessage(responseScanData.errorMessage);

    const serialNumberResult: IdentResult | null =
      getSerialNumberResult(responseScanData);

    if (serialNumberResult) {
      setIdentAssignedNumber(serialNumberResult.resultSerialNumber.sn);
      const firstOrderResult = getOrderResult(firstScanResult);

      if (firstOrderResult) {
        // if we Start Scan from Order - renew it
        const { resultSerialNumber, ...orderResult } = serialNumberResult;
        setFirstScanResult(orderResult);
      }
    }
  }
};
