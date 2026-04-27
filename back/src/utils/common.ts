import { ComponentN, OrderFromScanN } from "../definitions";

/*
order 9999999999 true;
materrNumberMain- firsr position, materil  description , 1, false, 10
materrNumberChild1 - firsr position, materil  description child1, 2, false
materrNumberChild2- firsr position, materil  description child2, 2, false
...
;
materrNumberMain, materil  description , 1, false, 20
materrNumberChild1, materil  description child1, 2, false
materrNumberChild2, materil  description child2, 2, false



*/

/*
order 111-or  true;
111-mn, 111-mn  description , 1, false, 10
 111-1, 111-1 description child1, 2, false
111-2, 111-2 description child1, 2, true
111-3, 111-3 description child1, 3,false
;
222-mn, 222-mn  description , 1, false, 20
 222-1, 222-1 description child1, 4, false
222-2, 222-2 description child1, 5, true
222-3, 222-3 description child1, 6,false
*/

export const parseScanObjectNew = (data: string): OrderFromScanN |null => {
  const trimData = data.trim();
  //const ob: Record<string, string> = {};
  // const components: Component[] = [];
  console.log(" in parseScanObjectNew");
  const parts = trimData.split(";");
  
  // console.log(" in parseScanObjectNew", parts.length)



  if (parts.length < 1) {
    return null;
  }
 
  const [order, number, isProductionStr, status] = parts[0]
    .split(" ")
    .filter((item) => !!item.length);

   

  if (!order || !number || !isProductionStr || order.trim() !== "order") {
    return null;
  }

  const orderFromScan: OrderFromScanN = {
    orderNumber: number,
    isProduction: isProductionStr.trim() === "true",
    status: status ?? "in progress",
    items: [],
  };

  if(parts.length === 1) {
    return orderFromScan;
  }
  //   console.log(" in parseScanObjectNew orderFromScan", orderFromScan)

  for (let i = 1; i < parts.length; i++) {
       console.log("parts[i]", i, parts[i])
    const dataLines = parts[i]
      .split("\n")
      .filter((line) => line.trim().length > 0);
    if (dataLines.length < 1) {
      return null;
    }
      console.log(" in parseScanObjectNew first line", dataLines.length,  dataLines[0]);
    const [materialNumber, details, countItemsStr, isBatchStr, positionStr] =
      dataLines[0].split("&"); // was ,
         console.log(" in parseScanObjectNew first line", materialNumber, details, countItemsStr, isBatchStr,positionStr)

    const main: ComponentN = {
      materialNumber: materialNumber.trim(),
      materialDetails: details.trim(),
      countItems: parseInt(countItemsStr),
      isBatch: isBatchStr.trim() === "true",
    };

        console.log("COmponent main ", main, positionStr)

    const position = positionStr ? parseInt(positionStr) : 10;

    const children: ComponentN[] = [];

    orderFromScan.items.push({
      main,
      position,
      children,
    });
    //  console.log("orderFromScan main ",orderFromScan)

    if (dataLines.length < 2) {
      return null;
    }
    for (let j = 1; j < dataLines.length; j++) {
          console.log(" in parseScanObjectNew next line", j,  dataLines[j]);
      const [materialNumber, details, countItemsStr, isBatchStr] =
        dataLines[j].split("&"); // was ,
      const child: ComponentN = {
        materialNumber: materialNumber.trim(),
        materialDetails: details.trim(),
        countItems: parseInt(countItemsStr),
        isBatch: isBatchStr.trim() === "true",
      };
         console.log(" in parseScanObjectNew next line", j,  dataLines[j], child);
      children.push(child);
         console.log("orderFromScan  ",j, orderFromScan, orderFromScan.items.length, )
    }
  }

  console.log("final orderFromScan", orderFromScan);

  return orderFromScan;
};

export const getIdentNumberFromScan = (trimData: string): string | null => {
  const ar = trimData
    .split(" ")
    .map((item) => item.trim())
    .filter((item) => item.length);
  if (ar.length > 0 && ar[0] === "ident") {
    return ar[1];
  }

  return null;
};
