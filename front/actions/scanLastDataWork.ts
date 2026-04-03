import {
  getNewIdentResult,
  getOrderResult,
  getSerialNumberResult,
  isOrderResultFull,
 
} from "../helpers/utils";
import {
  IdentAssignBody,
  IdentResult,
  NewIdentResult,
  OrderResult,
  ScanIdentBody,
  ScanOrderBody,
  ScanResult,
} from "../../shared/commonTypes";


import { assignIdentToOrder } from "./assignIdentToOrder";

import { DEFAULT_POSITION } from "../constants/ui";
import { sendScanOrder } from "./sendScanOrder";
import { sendScanIdent } from "./sendScanIdent";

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

  if (firstNewIdentResult) {
      if (!trimData.startsWith("order")) {
      setErrorMessage("Scanned object is not order");
      return;
    }

    const scanOrderBody: ScanOrderBody = {
      data: scanLastData,
    };

    const responseScanData: ScanResult | null = await sendScanOrder({
      scanOrderBody,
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
        newIdentResult: firstNewIdentResult,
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

     const scanIdentBody: ScanIdentBody = {
      data: scanLastData,
      currentOrderNumber: firstOrderResult.orderDB.order,
     };

    const responseScanData: ScanResult | null = await sendScanIdent({
      scanIdentBody,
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
          newIdentResult: lastNewIdentResult,
          setNotAssignedPositions,
          setErrorMessage,
          setIdentAssignedNumber,
          setFirstScanResult,
          firstScanResult,
        });
        return;
      }

     
      console.log("scanLastDataWork responseScanData", responseScanData);

      const serialNumberResult: IdentResult | null =
        getSerialNumberResult(responseScanData);

      if (serialNumberResult) {
        setErrorMessage("This ident number  in other order");
      } 
    /*   else {
        setErrorMessage("Incorrect ident number or order was scanned");
      }  */
    }
  }
};

const processLastScanData = async ({
  orderResult,
  newIdentResult,
  setNotAssignedPositions,
  setErrorMessage,
  setIdentAssignedNumber,
  setFirstScanResult,
  firstScanResult,
}: {
  orderResult: OrderResult;
  newIdentResult: NewIdentResult;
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
    const identAssignBody: IdentAssignBody = {
      newIdentNumber: newIdentResult.newIdentNumber,
      identScanData: newIdentResult.identScanData,
      currentOrderNumber: orderResult.orderDB.order,
      position: DEFAULT_POSITION,
    };
    await assignIdentToOrder({
      setErrorMessage,
      clearNotAssignedPositions: () => setNotAssignedPositions([]),
      setIdentAssignedNumber,
      setFirstScanResult,
      firstScanResult,
      identAssignBody,
    });
  } else {
    setNotAssignedPositions(notAssignedPositions);
  }
};

const getNotAssignedPositions = (orderResult: OrderResult) => {
  const countItems = orderResult.orderDB.countItems;
  const assignedSerialNumberPositions =
    orderResult.serialNumbers.map(item => item.position);
  const notAssignedPositions: number[] = [];

  for (let i = 0; i < countItems; i++) {
    const num = (i + 1) * 10;

    if (!assignedSerialNumberPositions.includes(num)) {
      notAssignedPositions.push(num);
    }
  }

  return notAssignedPositions;
};
