import { getNewIdentResult, getOrderResult } from "../helpers/utils";
import {
  NewIdentResult,
  OrderResult,
  ScanBody,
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

  if (firstNewIdentResult && lastOrderResult) {
    identScanData = firstNewIdentResult.identScanData;
    orderNumber = lastOrderResult.resultOrder.number;
  }

  if (firstOrderResult && lastNewIdentResult) {
    identScanData = lastNewIdentResult.identScanData;
    orderNumber = firstOrderResult.resultOrder.number;
  }

  if (!identScanData || !orderNumber) {
    return;
  }

  const scaBody: ScanBody = {
    data: identScanData,
    currentOrderNumber: orderNumber,
    position,
  };

  await assignIdentToOrder({
    setErrorMessage,
    clearNotAssignedPositions,
    setIdentAssignedNumber,
    setFirstScanResult,
    firstScanResult,
    scaBody,
  });
};
