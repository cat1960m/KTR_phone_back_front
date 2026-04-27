export type ItemsToShow = {
    numberItem : string;
    countAssignedSerialNumbers: number;
    materials: string | null;
    status: string| null;
    assigned: string | null;
    description : string | null;
    info: string;
    order: string | null;
}

export type ErrorResult = {
   errorMessage: string;
}

/* export type SerialNumber = {
  id: number;
  sn: string;
  scanId: number;
  orderId: number | null;
  position: number;
};

export type Order = {
  id: number;
  number: string;
  details?: string;
  materials: string;
  countItems: number;
  scanId: number;
};

export type ErrorResult = {
   errorMessage: string;
}

export type OrderResult = ErrorResult & {
  resultOrder: Order;
  assignedSerialNumberPositions: number[];
  isIdentAddedToOrder: boolean;
};

export type IdentResult = OrderResult & {
  resultSerialNumber: SerialNumber;
};

export type NewIdentResult = ErrorResult & {
  newIdentNumber: string;
  identScanData: string;
};

export type ScanBody = {
  data: string;
  details?: string;
  currentOrderNumber?: string;
  position: number;
};

export type ItemsToShow = {
    numberItem : string;
    countAssignedSerialNumbers: number;
    materials: string | null;
    status: string| null;
    assigned: string | null;
    description : string | null;
    info: string;
    order: string | null;
}

export type AssignIdentToPositionArgs = {
    position: number;
    closeInfoCallback: () => void;
    scanData: string;
    currentOrderNumber: string;
  };

export type ScanResult = ErrorResult | OrderResult | IdentResult | NewIdentResult;
 */