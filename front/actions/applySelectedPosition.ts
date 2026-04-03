import { getNewIdentResult, getOrderResult } from "../helpers/utils";
import {
  IdentAssignBody,
  NewIdentResult,
  OrderResult,
   ScanIdentBody,
  ScanResult,
} from "../../shared/commonTypes";

import { assignIdentToOrder } from "./assignIdentToOrder";

export const applySelectedPosition = async ({
  position,
  setErrorMessage,
  clearNotAssignedPositions,
  setIdentAssignedNumber,
  setFirstScanResult,
  firstScanResult,
  lastScanResult,
}: {
  position: number;
  setErrorMessage: (val: string) => void;
  clearNotAssignedPositions: () => void;
  setIdentAssignedNumber: (Data: string) => void;
  setFirstScanResult: (data: ScanResult) => void;
  firstScanResult: ScanResult;
  lastScanResult: ScanResult | null;
}) => {
  const firstNewIdentResult: NewIdentResult | null =
    getNewIdentResult(firstScanResult);

  const firstOrderResult: OrderResult | null = getOrderResult(firstScanResult);

  const lastNewIdentResult = getNewIdentResult(lastScanResult);
  const lastOrderResult = getOrderResult(lastScanResult);

  let identScanData = "";
  let orderNumber = "";
  let identNumber = "";

  if (firstNewIdentResult && lastOrderResult) {
    identScanData = firstNewIdentResult.identScanData;
    identNumber = firstNewIdentResult.newIdentNumber;
    orderNumber = lastOrderResult.orderDB.order;
  }

  if (firstOrderResult && lastNewIdentResult) {
    identScanData = lastNewIdentResult.identScanData;
    identNumber = lastNewIdentResult.newIdentNumber;
    orderNumber = firstOrderResult.orderDB.order;
  }

  if (!identScanData || !orderNumber || !identNumber) {
    return;
  }

  const identAssignBody: IdentAssignBody = {
    newIdentNumber: identNumber,
    identScanData: identScanData,
    currentOrderNumber: orderNumber,
    position,
  };

  await assignIdentToOrder({
    setErrorMessage,
    clearNotAssignedPositions,
    setIdentAssignedNumber,
    setFirstScanResult,
    firstScanResult,
    identAssignBody,
  });
};
