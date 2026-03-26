import express, { Request, Response } from "express";
import { auth } from "../middleware/auth";
import { scanSchema } from "../validators/scan";
import { RequestExt, ScanCreate, ValidationError } from "../definitions";
import { stop } from "../app";
import { saveOrder } from "../DB/saveOrder";
import { saveIdent } from "../DB/saveIdent";
const scanRouter = express.Router();

scanRouter.post("/", auth, async (req: Request, res: Response) => {
  console.log(" my scan");
  if (stop) {
    console.log("---is stop", stop);
    return res.status(500).json({ message: "stop" });
  }
  const body = req.body;
  console.log("---scan body", body);
  const parsedBody = scanSchema.safeParse(body);

  if (!parsedBody.success) {
    throw new ValidationError(parsedBody.error);
  }

  const bodyData = parsedBody.data;
  console.log("---scan bodyData", bodyData);

  const { data, details, currentOrderNumber, position } = bodyData;
  const user = (req as RequestExt).user.user;
  console.log("-----save scan user", user);

  try {
    const trimData = data.trim();
    const ob: Record<string, string> = {};
    const dataLines = trimData.split("\n");
    console.log("TrimData", trimData, dataLines);
    dataLines.forEach((line) => {
      const items = line
        .split(" ")
        .map((item) => item.trim())
        .filter((item) => item.length);
      console.log("items", items);
      if (items.length > 1) {
        ob[items[0]] = items[1];
      }
    });

    console.log("_-------ob", ob);
    if (!("order" in ob) && !("ident" in ob)) {
      return res.status(200).json({ errorMessage: "Incorrect type data" });
    }

    const scanCreate: ScanCreate = { data, details: details, email: user };

    if ("order" in ob) {
      console.log("Order scanned");
      saveOrder({
        ob,
        currentOrderNumber: currentOrderNumber ?? null,
        scanCreate,
        res,
        scanData: data,
      });
    } else if ("ident" in ob) {
      console.log("ident scanned");
      saveIdent({
        identNumber: ob.ident,
        currentOrderNumber: currentOrderNumber ?? null,
        scanCreate,
        res,
        scanData: data,
        position: position ?? 10,
      });
    }
  } catch (Err) {
    res.status(500).json({ error: Err?.toString() ?? "error" });
    console.log("save scan error", Err);
  }
});

export default scanRouter;
