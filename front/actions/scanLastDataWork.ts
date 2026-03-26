import {
  getNewIdentResult,
  getOrderResult,
  getSerialNumberResult,
  isOrderResultFull,
} from "../helpers/utils";
import {
  IdentResult,
  NewIdentResult,
  OrderResult,
  ScanBody,
  ScanResult,
} from "../../shared/commonTypes";

import { sendScan } from "./sendScan";

import { assignIdentToOrder } from "./assignIdentToOrder";

import { DEFAULT_POSITION } from "../constants/ui";

export const scanLastDataWork = async ({
  scanLastData,
  firstScanResult,
  setErrorMessage,
  setLastScanResult,
  setIdentAssignedNumber,
  setFirstScanResult,
  setNotAssignedPositions,
}: {
  scanLastData: string;
  firstScanResult: ScanResult;
  setErrorMessage: (val: string) => void;
  setLastScanResult: (data: ScanResult | null) => void;
  setNotAssignedPositions: (data: number[]) => void;
  setIdentAssignedNumber: (Data: string) => void;
  setFirstScanResult: (data: ScanResult) => void;
}) => {
  //const ob: Record<string, string> = JSON.parse(scanLastData);
  const trimData = scanLastData.trim();

  const firstNewIdentResult: NewIdentResult | null =
    getNewIdentResult(firstScanResult);

  const scaBody: ScanBody = {
    data: scanLastData,
    currentOrderNumber: undefined,
    position: DEFAULT_POSITION,
  };

  if (firstNewIdentResult) {
    if (!trimData.startsWith("order")) {
      setErrorMessage("Scanned object is not order");
      return;
    }

    const responseScanData: ScanResult | null = await sendScan({
      scaBody,
      setErrorMessage,
    });

    const orderResult = getOrderResult(responseScanData);

    if (!orderResult) {
      setErrorMessage("Incorrect order");
      return;
    }

    if (isOrderResultFull(orderResult)) {
      setErrorMessage("Order result is full. can not assign ident");
    } else {
      setLastScanResult(orderResult);
      processLastScanData({
        orderResult,
        identScanData: firstNewIdentResult.identScanData,
        setNotAssignedPositions,
        setErrorMessage,
        setIdentAssignedNumber,
        setFirstScanResult,
        firstScanResult,
      });
    }

    return;
  }

  const firstOrderResult: OrderResult | null = getOrderResult(firstScanResult);

  if (firstOrderResult) {
    if (isOrderResultFull(firstOrderResult)) {
      setErrorMessage("This order is full");
      return;
    }

    if (!trimData.startsWith("ident")) {
      setErrorMessage("Scanned object is not ident");
      return;
    }

    const responseScanData: ScanResult | null = await sendScan({
      scaBody,
      setErrorMessage,
    });

    if (responseScanData) {
      const lastNewIdentResult: NewIdentResult | null =
        getNewIdentResult(responseScanData);

      if (lastNewIdentResult) {
        //try to assign not assigned Ident to order - correct situation
        setLastScanResult(lastNewIdentResult);
        processLastScanData({
          orderResult: firstOrderResult,
          identScanData: lastNewIdentResult.identScanData,
          setNotAssignedPositions,
          setErrorMessage,
          setIdentAssignedNumber,
          setFirstScanResult,
          firstScanResult,
        });
        return;
      }

      const serialNumberResult: IdentResult | null =
        getSerialNumberResult(responseScanData);

      if (serialNumberResult) {
        setErrorMessage("This ident number  in other order");
      } else {
        setErrorMessage("Incorrect ident number or order was scanned");
      }
    }
  }
};

const processLastScanData = async ({
  orderResult,
  identScanData,
  setNotAssignedPositions,
  setErrorMessage,
  setIdentAssignedNumber,
  setFirstScanResult,
  firstScanResult,
}: {
  orderResult: OrderResult;
  identScanData: string;
  setNotAssignedPositions: (data: number[]) => void;
  setErrorMessage: (val: string) => void;
  setIdentAssignedNumber: (Data: string) => void;
  setFirstScanResult: (data: ScanResult) => void;
  firstScanResult: ScanResult;
}) => {
  if (isOrderResultFull(orderResult)) {
    return;
  }

  const notAssignedPositions = orderResult
    ? getNotAssignedPositions(orderResult)
    : [];

  if (!notAssignedPositions.length) {
    setErrorMessage("Order is full");
    return;
  }

  if (notAssignedPositions.length === 1) {
    const scaBody: ScanBody = {
      data: identScanData,
      currentOrderNumber: orderResult.resultOrder.number,
      position: DEFAULT_POSITION,
    };
    await assignIdentToOrder({
      setErrorMessage,
      clearNotAssignedPositions: () => setNotAssignedPositions([]),
      setIdentAssignedNumber,
      setFirstScanResult,
      firstScanResult,
      scaBody,
    });
  } else {
    setNotAssignedPositions(notAssignedPositions);
  }
};

const getNotAssignedPositions = (orderResult: OrderResult) => {
  const countItems = orderResult.resultOrder.countItems;
  const assignedSerialNumberPositions =
    orderResult.assignedSerialNumberPositions;
  const notAssignedPositions: number[] = [];

  for (let i = 0; i < countItems; i++) {
    const num = (i + 1) * 10;

    if (!assignedSerialNumberPositions.includes(num)) {
      notAssignedPositions.push(num);
    }
  }

  return notAssignedPositions;
};
