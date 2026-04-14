import express, { Request, Response } from "express";
import { auth } from "../middleware/auth";
import {
  scanAssignBodySchemaN,
  scanHomeBodySchema,
  scanIdentBodySchema,
  scanInstallBodySchemaN,
  scanOrderBodySchema,
} from "../validators/scan";
import { RequestExt, ScanCreate, ValidationError } from "../definitions";
import { stop } from "../app";
import { saveOrder } from "../DB/saveOrder";
import { checkIdent } from "../DB/checkIdent";
import {
  IdentAssignBodyN,
  ScanHomeBody,
  ScanIdentBody,
  ScanInstallBodyN,
  ScanOrderBody,
} from "../../../shared/commonTypes";
import {
  getIdentNumberFromScan,
} from "../utils/common";
import { assignIdent } from "../DB/assignIdent";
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

  const { data } = bodyData;
  const user = (req as RequestExt).user.user;
  console.log("-----save scan user", user);

  const scanCreate: ScanCreate = { data, details: "", email: user };

  try {
    const trimData = data.trim();

    if (!trimData.startsWith("order") && !trimData.startsWith("ident")) {
      return res.status(200).json({ errorMessage: `Incorrect type data ${trimData}` });
    }

    if (trimData.startsWith("order")) {
      return await saveOrder({
        scanTrimData: trimData,
        scanCreate,
        res,
      });
    } else if (trimData.startsWith("ident")) {
      const identNumber = getIdentNumberFromScan(trimData);

      if (identNumber) {
        await checkIdent({
          identNumber,
          currentOrderNumber: null,
          selectedPosition: null,
          scanData: data,
          res,
        });
      } else {
        return res
          .status(200)
          .json({ errorMessage: "Incorrect ident type data" });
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

  const { data, newIdentNumber, identScanData } = bodyData;

  try {
    const trimData = data.trim();

    if (!trimData.startsWith("order")) {
      return res.status(200).json({ errorMessage: "Incorrect order data" });
    }

    const user = (req as RequestExt).user.user;
    console.log("-----save scan user", user);
    const scanCreate: ScanCreate = { data, details: "", email: user };
    const scanCreateIdent: ScanCreate = { data: identScanData, details: "", email: user };

    await saveOrder({
      scanTrimData: trimData,
      scanCreate,
      scanCreateIdent,
      newIdentNumber,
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

  const { data,  currentOrderNumber, selectedPosition } = bodyData;
  const user = (req as RequestExt).user.user;
  console.log("-----save scan user", user);

  const trimData = data.trim();

  if (!trimData.startsWith("ident")) {
    return res.status(200).json({ errorMessage: "Incorrect ident data" });
  }

  const identNumber = getIdentNumberFromScan(trimData);

  if (!identNumber) {
    return res.status(200).json({ errorMessage: "Incorrect type data ident " });
  }
  
  console.log("-----save scan user", user);

  

  await checkIdent({
    identNumber,
    currentOrderNumber,
    selectedPosition,
    scanData: data,
    user,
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
  const parsedBody = scanAssignBodySchemaN.safeParse(body);

  if (!parsedBody.success) {
    throw new ValidationError(parsedBody.error);
  }

  const bodyData: IdentAssignBodyN = parsedBody.data;
  console.log("---assign scan bodyData", bodyData);

  const { newIdentNumber, identScanData, currentOrderNumber, selectedPosition } =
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
    selectedPosition,
  });
});

scanRouter.post("/install", auth, async (req: Request, res: Response) => {
  console.log(" my scan ident new");
  if (stop) {
    console.log("---is stop", stop);
    return res.status(500).json({ message: "stop" });
  }
  const body = req.body;
  console.log("---scan install body=====", body, scanInstallBodySchemaN);
  const parsedBody = scanInstallBodySchemaN.safeParse(body);

  if (!parsedBody.success) {
    throw new ValidationError(parsedBody.error);
  }

  const bodyData: ScanInstallBodyN = parsedBody.data;
  console.log("---scan bodyData", bodyData);

  const { data, sn, materialNumber } = bodyData;
  const trimData = data.trim();

  if (!trimData.startsWith("ident")) {
    return res
      .status(200)
      .json({ errorMessage: `Incorrect ident data ${trimData}` });
  }

  const identNumber = getIdentNumberFromScan(trimData);

  if (!identNumber) {
    return res.status(200).json({ errorMessage: "Incorrect type data install" });
  }

  await installIdent({
    identNumber: identNumber,
    materialNumber,
    sn,
    res,
  });
});

export default scanRouter;
