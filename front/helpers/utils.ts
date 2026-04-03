import {
  ErrorResult,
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
): OrderResult | null => (result && "orderDB" in result ? result : null);

export const getSerialNumberResult = (
  result: ScanResult | null,
): IdentResult | null => (result && "serialNumberDB" in result ? result : null);

export const isOrderResultFull = (orderResult: OrderResult) => {
  return orderResult.orderDB.countItems <= orderResult.serialNumbers.length;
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
