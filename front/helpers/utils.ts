import {
  ErrorResult,
  IdentResultN,
  NewIdentResult,
  OrderResultN,
  ScanResult,
} from "../../shared/commonTypes";

export const getNewIdentResult = (
  result: ScanResult | null,
): NewIdentResult | null =>
  result && "newIdentNumber" in result ? result : null;

export const getOrderResult = (
  result: ScanResult | null,
): OrderResultN | null => (result && "orderData" in result ? result : null);

export const getSerialNumberResult = (
  result: ScanResult | null,
): IdentResultN | null => (result && "serialNumber" in result ? result : null);

export const isOrderResultFull = (orderResult: OrderResultN, selectedPosition: number) => {
  const selComponentInfo = orderResult.orderComponentInfoList.find(item => item.position === selectedPosition);
  if(!selComponentInfo) {
    return true;
  }
   console.log("isOrderResultFull selComponentInfo", selComponentInfo);
  const assigned = orderResult.assignedSerialNumbers.filter(item => item.materialId === selComponentInfo.materialId);
  return assigned.length >= selComponentInfo.countItems;
};

export const isScanResponseCorrect = (
  response: ScanResult | null,
  setErrorMessage: (err: string) => void,
) => {
  const error: ErrorResult | null =
    !!response &&
    "errorMessage" in response &&
    response["errorMessage"]?.length > 0
      ? response
      : null;

  if (!!error ) {
    setErrorMessage(error.errorMessage);
  }

  return !error;
};
