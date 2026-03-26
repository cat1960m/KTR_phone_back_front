import {
  IdentResult,
  NewIdentResult,
  OrderResult,
  ScanResult,
} from "../../shared/commonTypes";

export const getNewIdentResult = (
  result: ScanResult | null,
): NewIdentResult | null =>
  result && "newIdentNumber" in result ? result : null;

export const getOrderResult = (
  result: ScanResult | null,
): OrderResult | null =>
  result && !("resultSerialNumber" in result) && "resultOrder" in result
    ? result
    : null;

export const getSerialNumberResult = (
  result: ScanResult | null,
): IdentResult | null =>
  result && "resultSerialNumber" in result ? result : null;

export const isOrderResultFull = (orderResult: OrderResult) => {
  return (
    orderResult.resultOrder.countItems <=
    orderResult.assignedSerialNumberPositions.length
  );
};

export const isScanResponseCorrect = (response?: ScanResult | null, setErrorMessage?: (err: string) => void) => {
  const isCorrect =  !!response && !(response["errorMessage"]?.length > 0);
  if(!isCorrect && setErrorMessage) {
    setErrorMessage(response?.["errorMessage"] ?? "Error")
  }

  return isCorrect;
}
