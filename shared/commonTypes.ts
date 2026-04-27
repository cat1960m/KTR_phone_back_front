export type SerialNumberChildN = {
  serialNumberId: number;
  sn: string;
  materialNumber: string;
};
export type Batch = {
  batchId: number;
  batchName: string;
  batchCount: number;
  materialNumber: string;
};

export type ErrorResult = {
  errorMessage: string;
};

export type MaterialComponentInfo = {
  materialId: number;
  materialNumber: string;
  materialDetails: string;
  countItems: number;
  isBatch: boolean;
};

export type OrderComponentInfo = MaterialComponentInfo & {
  position: number;
};

export type SerialNumberN = {
  id: number;
  sn: string;
  scanId: number;
  orderId: number;
  status: string | null;
  parentId: number | null;
  parentSn: String | null;
  materialId: number;
  materialNumber: string;
  materialDetails: string;
  customerSN: string | null;
  supplierSN: string | null;
};

export type OrderData = {
  id: number;
  orderNumber: string;
  status: string;
  scanId: number;
  isProduction: boolean;
};

export type TestDB = {
  id: number;
  name: string;
  units: string | null;
  isOrder: boolean;
  minValue: number | null;
  maxValue: number | null;
  isOkOnly: boolean
}

export type Test = TestDB & {
  sample: string | null;
  value: number | null;
  isOk:  boolean| null;
  comments: string;
};

export type TestGroup = {
  id:  number;
  name: string;
  isMain: boolean;
  tests: Test[];
  materialNumber: string;
};

export type SerialNumberViewData= {
  sn: string;
  materialNumber: string;
  testResultCount: number;
  testResultNeeded: number;
  installedSnCount: number;
  installedSnNeeded: number;
}

export type OrderResultN = {
  orderData: OrderData;
  orderComponentInfoList: OrderComponentInfo[];
  assignedSerialNumbers: SerialNumberN[];
  selectedPosition: number | null; //
  serialNumberViewDataList: SerialNumberViewData[];
};

export type IdentResultN = {
  serialNumber: SerialNumberN;
  orderResult: OrderResultN;
  children: SerialNumberChildN[];
  batches: Batch[];
  materialComponentInfoList: MaterialComponentInfo[];
  testGroups: TestGroup[];
};

export type NewIdentResult = {
  newIdentNumber: string;
  identScanData: string;
};

export type ScanHomeBody = {
  data: string;
};
export type ScanOrderBody = {
  data: string;
  newIdentNumber: string;
  identScanData: string;
};
export type ScanIdentBody = {
  data: string;
  currentOrderNumber: string;
  selectedPosition: number; ///!!!
};

export type IdentAssignBodyN = {
  newIdentNumber: string;
  identScanData: string;
  currentOrderNumber: string;
  selectedPosition: number; ////!!!
};

export type ScanInstallBodyN = {
  data: string;
  sn: string;
  materialNumber?: string;
};

export type BatchBody = {
  name: string;
  count: number;
  materialNumber: string;
  serialNumber: string;
};

export type SNBody = {
  value: string;
  isClient: boolean;
  serialNumber: string;
};

export type TestBody = {
  value?: number | null;
  isOk?: boolean | null;
  isOkOnly: boolean;
  comments: string;
  testId: number;
  serialNumber: string;
  isOrder: boolean;
  
};

/////

export type ScanResult =
  | ErrorResult
  | OrderResultN
  | IdentResultN
  | NewIdentResult;
