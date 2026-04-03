import { Component } from "../../../shared/commonTypes";
import { OrderFromScan } from "../definitions";
import { orderScanSchema } from "../validators/scan";

export const parseScanObject = (data: string): OrderFromScan | null => {
  const trimData = data.trim();
  const ob: Record<string, string> = {};
  const components: Component[] = [];
  const dataLines = trimData.split("\n");
  console.log("TrimData", trimData, dataLines);
  dataLines.forEach((line) => {
    if (line.includes(",")) {
      const items = line.split(",").map(item => item.trim());
       const component: Component = {
        materials: items[0] ?? "",
        details: items[1] ?? "",
        countItems: parseInt(items[2] ?? "0"),
        isBatch: items[3] == "true" ,
      };
      console.log("component", items, component)
      components.push(component);
    } else {
      const items = line
        .split(":")
        .map((item) => item.trim())
        .filter((item) => item.length);
      console.log("items", items);
      if (items.length > 1) {
        ob[items[0].trim()] = items[1].trim();
      }
    }
  });

  const parseOrder = orderScanSchema.safeParse(ob);

  if (parseOrder.success) {
    const countItems = parseInt(parseOrder.data?.countItems);
    const isProduction = parseOrder.data.isProduction === "true" 

    const order: OrderFromScan = {
      ...parseOrder.data,
      countItems,
      isProduction,
      components,
    };

    return order;
  } else {
    return null;
  }
};

export const getIdentNumberFromScan = (trimData: string): string | null => {
    const ar = trimData.split(" ").map((item) => item.trim()).filter((item) => item.length);
    if(ar.length >0 && ar[0] === "ident") {
        return ar[1]
    }

    return null;
}
