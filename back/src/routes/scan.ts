import express, { Request, Response } from "express";
import { auth } from "../middleware/auth";
import {
  scanAssignBodySchema,
  scanHomeBodySchema,
  scanIdentBodySchema,
  scanInstallBodySchema,
  scanOrderBodySchema,
} from "../validators/scan";
import { RequestExt, ScanCreate, ValidationError } from "../definitions";
import { stop } from "../app";
import { saveOrder } from "../DB/saveOrder";
import { checkIdent } from "../DB/checkIdent";
import {
  IdentAssignBody,
  OrderDB,
  ScanHomeBody,
  ScanIdentBody,
  ScanInstallBody,
  ScanOrderBody,
  SerialNumberDB,
} from "../../../shared/commonTypes";
import { getIdentNumberFromScan,  parseScanObject } from "../utils/common";
import { assignIdent } from "../DB/assignIdent";
import { getOrderDBbyId, getOrderDBbyOrderNumber, getSerialNumberDBByIdentNumber } from "../DB/helpers";
import { COMPLETED_STATUS } from "../constants";
import { installIdent } from "../DB/installIdent";
const scanRouter = express.Router();



scanRouter.post("/home", auth, async (req: Request, res: Response) => {
  console.log("====== my scan home");
  if (stop) {
    console.log("---is stop", stop);
    return res.status(500).json({ message: "stop" });
  }
  const body = req.body;
  console.log("---scan body", body);
  const parsedBody = scanHomeBodySchema.safeParse(body);

  if (!parsedBody.success) {
    throw new ValidationError(parsedBody.error);
  }

  const bodyData: ScanHomeBody = parsedBody.data;
  console.log("---scan bodyData", bodyData);

  const { data, details } = bodyData;
  const user = (req as RequestExt).user.user;
  console.log("-----save scan user", user);

  const scanCreate: ScanCreate = { data, details: details, email: user };

  try {
    const trimData = data.trim();

    if (!trimData.startsWith("order") && !trimData.startsWith("ident")) {
      return res.status(200).json({ errorMessage: "Incorrect type data" });
    }

    if (trimData.startsWith("order")) {
      const orderFromScan = parseScanObject(trimData);
      if (!orderFromScan) {
        return res.status(200).json({ errorMessage: "Incorrect type data" });
      }

      console.log("orderFromScan", orderFromScan);

      await saveOrder({
        orderFromScan,
        scanCreate,
        res,
      });
    } else if (trimData.startsWith("ident")) {
      const identNumber = getIdentNumberFromScan(trimData);
     
       if (identNumber) {
        await checkIdent({
          identNumber,
          currentOrderNumber:null,
          scanData: data,
          res,
        });
      } else {
        return res.status(200).json({ errorMessage: "Incorrect ident type data" });
      }
    }
  } catch (Err) {
    res.status(500).json({ error: Err?.toString() ?? "error" });
    console.log("save scan error home", Err);
  }
});

scanRouter.post("/order", auth, async (req: Request, res: Response) => {
  console.log(" my scan order");
  if (stop) {
    console.log("---is stop", stop);
    return res.status(500).json({ message: "stop" });
  }
  const body = req.body;
  console.log("---scan order body", body);
  const parsedBody = scanOrderBodySchema.safeParse(body);

  if (!parsedBody.success) {
    throw new ValidationError(parsedBody.error);
  }

  const bodyData: ScanOrderBody = parsedBody.data;
  console.log("---scan bodyData", bodyData);

  const { data, details } = bodyData;

  try {
    const trimData = data.trim();

    if (!trimData.startsWith("order")) {
      return res.status(200).json({ errorMessage: "Incorrect order data" });
    }

    const orderFromScan = parseScanObject(trimData);

    if (!orderFromScan) {
      return res.status(200).json({ errorMessage: "Incorrect order data" });
    }

    const user = (req as RequestExt).user.user;
    console.log("-----save scan user", user);

    const scanCreate: ScanCreate = { data, details, email: user };

    await saveOrder({
      orderFromScan,
      scanCreate,
      res,
    });
  } catch (Err) {
    res.status(500).json({ error: Err?.toString() ?? "error" });
    console.log("save scan error order", Err);
  }
});

scanRouter.post("/ident", auth, async (req: Request, res: Response) => {
  console.log(" my scan ident new");
  if (stop) {
    console.log("---is stop", stop);
    return res.status(500).json({ message: "stop" });
  }
  const body = req.body;
  console.log("---scan ident body", body);
  const parsedBody = scanIdentBodySchema.safeParse(body);

  if (!parsedBody.success) {
    throw new ValidationError(parsedBody.error);
  }

  const bodyData: ScanIdentBody = parsedBody.data;
  console.log("---scan bodyData", bodyData);

  const { data, details, currentOrderNumber } = bodyData;
  const user = (req as RequestExt).user.user;
  console.log("-----save scan user", user);

  const trimData = data.trim();

  if (!trimData.startsWith("ident")) {
    return res.status(200).json({ errorMessage: "Incorrect ident data" });
  }

  const identNumber = getIdentNumberFromScan(trimData);
 
  if (!identNumber) {
    return res.status(200).json({ errorMessage: "Incorrect type data" });
  }

  await checkIdent({
    identNumber,
    currentOrderNumber: currentOrderNumber ?? null,
    scanData: data,
    res,
  });
});

scanRouter.post("/assign", auth, async (req: Request, res: Response) => {
  console.log(" my scan assign new");
  if (stop) {
    console.log("---is stop", stop);
    return res.status(500).json({ message: "stop" });
  }
  const body = req.body;
  console.log("---scan ident body", body);
  const parsedBody = scanAssignBodySchema.safeParse(body);

  if (!parsedBody.success) {
    throw new ValidationError(parsedBody.error);
  }

  const bodyData: IdentAssignBody = parsedBody.data;
  console.log("---scan bodyData", bodyData);

  const { newIdentNumber, identScanData, currentOrderNumber, position } =
    bodyData;
  const user = (req as RequestExt).user.user;
  console.log("-----save scan user", user);

  const scanCreate: ScanCreate = {
    data: identScanData,
    details: "",
    email: user,
  };

  await assignIdent({
    identNumber: newIdentNumber,
    currentOrderNumber,
    scanCreate,
    res,
    position,
  });
});


scanRouter.post("/install", auth, async (req: Request, res: Response) => {
  console.log(" my scan ident new");
  if (stop) {
    console.log("---is stop", stop);
    return res.status(500).json({ message: "stop" });
  }
  const body = req.body;
  console.log("---scan install body", body);
  const parsedBody = scanInstallBodySchema.safeParse(body);

  if (!parsedBody.success) {
    throw new ValidationError(parsedBody.error);
  }

  const bodyData: ScanInstallBody = parsedBody.data;
  console.log("---scan bodyData", bodyData);

  const { data, parentSN, materials } = bodyData;
  const trimData = data.trim();

  if (!trimData.startsWith("ident")) {
    return res.status(200).json({ errorMessage: `Incorrect ident data ${trimData}`});
  }

  const identNumber = getIdentNumberFromScan(trimData);
 
  if (!identNumber) {
    return res.status(200).json({ errorMessage: "Incorrect type data" });
  }

  await installIdent({
    identNumber: identNumber,
    materials,
    parentSN,
    res,
  });



  
});


export default scanRouter;
