import {
  getNewIdentResult,
  getOrderResult,
  getSerialNumberResult,
  isOrderResultFull,
 
} from "../helpers/utils";
import {
  IdentAssignBodyN,
  IdentResultN,
  NewIdentResult,
  OrderResultN,
  ScanIdentBody,
  ScanOrderBody,
  ScanResult,
} from "../../shared/commonTypes";


import { assignIdentToOrder } from "./assignIdentToOrder";

import { DEFAULT_POSITION } from "../../shared/constants";
import { sendScanOrder } from "./sendScanOrder";
import { sendScanIdent } from "./sendScanIdent";

export const scanLastDataWork = async ({
  scanLastData,
  firstScanResult,
  setErrorMessage,
  setLastScanResult,
  setIdentAssignedNumber,
  setFirstScanResult,
  selectedPosition
}: {
  scanLastData: string;
  firstScanResult: ScanResult;
  setErrorMessage: (val: string) => void;
  setLastScanResult: (data: ScanResult | null) => void;
  setIdentAssignedNumber: (Data: string) => void;
  setFirstScanResult: (data: ScanResult) => void;
  selectedPosition: number;
 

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
      newIdentNumber: firstNewIdentResult.newIdentNumber,
      identScanData: firstNewIdentResult.identScanData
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

    if (isOrderResultFull(orderResult, selectedPosition)) {
      setErrorMessage("Order result is full. can not assign ident");
    } else {
      setLastScanResult(orderResult);
      processLastScanData({
        orderResult,
        newIdentResult: firstNewIdentResult,
         setErrorMessage,
        setIdentAssignedNumber,
        setFirstScanResult,
        firstScanResult,
        selectedPosition
      });
    }

    return;
  }

  const firstOrderResult: OrderResultN | null = getOrderResult(firstScanResult);

  if (firstOrderResult) {
   
    if (isOrderResultFull(firstOrderResult, selectedPosition)) {
      setErrorMessage("This order is full");
      return;
    }

    if (!trimData.startsWith("ident")) {
      setErrorMessage("Scanned object is not ident");
      return;
    }

     const scanIdentBody: ScanIdentBody = {
      data: scanLastData,
      currentOrderNumber: firstOrderResult.orderData.orderNumber,
      selectedPosition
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
           setErrorMessage,
          setIdentAssignedNumber,
          setFirstScanResult,
          firstScanResult,
          selectedPosition
        });
        return;
      }

   
      const serialNumberResult: IdentResultN | null =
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
   setErrorMessage,
  setIdentAssignedNumber,
  setFirstScanResult,
  firstScanResult,
  selectedPosition,

}: {
  orderResult: OrderResultN;
  newIdentResult: NewIdentResult;
   setErrorMessage: (val: string) => void;
  setIdentAssignedNumber: (Data: string) => void;
  setFirstScanResult: (data: ScanResult) => void;
  firstScanResult: ScanResult;
  selectedPosition: number;
}) => {
  if (isOrderResultFull(orderResult, selectedPosition)) {
     setErrorMessage("Order is full");
    return;
  }

  const notAssignedPositionsCount = orderResult
    ? getCountNotAssignedPositions(orderResult, selectedPosition)
    : 0;

  if (notAssignedPositionsCount === 0) {
    setErrorMessage("Order is full");
    return;
  }

  const selectedComponentInfo = orderResult.orderComponentInfoList.find(item => item.position === selectedPosition);
  if(!selectedComponentInfo) {
    setErrorMessage("Incorrect order data");
    return;
  }



  if (notAssignedPositionsCount > 0) {
    const identAssignBody: IdentAssignBodyN = {
      newIdentNumber: newIdentResult.newIdentNumber,
      identScanData: newIdentResult.identScanData,
      currentOrderNumber: orderResult.orderData.orderNumber,
      selectedPosition: selectedComponentInfo.position,
    };
    await assignIdentToOrder({
      setErrorMessage,
      setIdentAssignedNumber,
      setFirstScanResult,
      firstScanResult,
      identAssignBody,
    });
  }
};

const getCountNotAssignedPositions = (orderResult: OrderResultN, selectedPosition: number): number => {

 const selectedComponentInfo = orderResult.orderComponentInfoList.find(item => item.position === selectedPosition);
  if(!selectedComponentInfo) {
    return 0;
  }
  const needed = selectedComponentInfo?.countItems ?? 0;
  const assignedSerialNumberPositions =
    orderResult.assignedSerialNumbers.filter(item => item.materialNumber === selectedComponentInfo.materialNumber).length;
  return needed - assignedSerialNumberPositions;

 /* for (let i = 0; i < countItems; i++) {
    const num = (i + 1) * 10;

    if (!assignedSerialNumberPositions.includes(num)) {
      notAssignedPositions.push(num);
    }
  }

  return notAssignedPositions; */

};
