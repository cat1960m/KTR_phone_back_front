export type SerialNumberDB= {
  id: number;
  sn: string;
  scanId: number;
  orderId: number;
  position: number;
  parentId: number | null;
};

export type SerialNumberChild= {
  id: number;
  sn: string;
  materials: string | null;
};

export type Component = {
  materials: string;
  details: string;
  countItems: number;
  isBatch: boolean;
}

export type ComponentDB = Component & {
  id: number;
}

export type OrderBase = {
  order: string,
  details :string,
  materials:string,
  countItems: number,
  isProduction: boolean,
}



export type OrderDB = OrderBase &{
  id: number;
  scanId: number;
  status: string;
};

export type OrderResult = {
   orderDB: OrderDB,
   components: ComponentDB[],
   serialNumbers: SerialNumberDB[],
}

export type ErrorResult = {
   errorMessage: string;
}


export type IdentResult =  {
  serialNumberDB: SerialNumberDB;
  orderResult: OrderResult;
  children: SerialNumberChild[];
};

export type NewIdentResult =  {
  newIdentNumber: string;
  identScanData: string;
};

export type ScanOrderBody = {
  data: string;
  details?: string;
};

export type ScanHomeBody = {
  data: string;
  details?: string;
};

export type IdentAssignBody = {
  newIdentNumber:string,
  identScanData:string,
  currentOrderNumber: string,
  position: number,
}

export type ScanIdentBody = {
  data: string;
  details?: string;
  currentOrderNumber?: string;
};

export type ScanInstallBody = {
  data: string;
  parentSN: string;
  materials: string;
};





export type ScanResult = ErrorResult | OrderResult | IdentResult | NewIdentResult;