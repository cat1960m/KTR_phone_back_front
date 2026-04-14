import express, { Request, Response } from "express";
import { auth } from "../middleware/auth";
import { RequestExt, ValidationError } from "../definitions";
import { stop } from "../app";
import { db } from "../DB";
import { serialNumberNs } from "../DB/schema";
import { deleteAssignment } from "../DB/schema";

import { eq } from "drizzle-orm";
import { COMPLETED_STATUS } from "../constants";
import { BatchBodySchema, scanHomeBodySchema, SNBodySchema } from "../validators/scan";
import { BatchBody, SNBody } from "../../../shared/commonTypes";
import { saveBatch } from "../DB/saveBatch";
import { getIdentResultN, getSerialNumberNByIdentNumber } from "../DB/helpers";
const serialNumberRouter = express.Router();

serialNumberRouter.delete("/assign/:serialNumber", auth, async (req: Request, res: Response) => {
  console.log("serialNumberRouter.delete");
  if (stop) {
    return res.status(500).json({ message: "stop" });
  }
  const params = req.params;
  const serialNumber =params["serialNumber"] || "";
///  console.log("delete serialNumber=", serialNumber)

  const user = (req as RequestExt).user.user;
 // console.log("-----save scan user", user);

  try {
    

    const serialNumbersFound = await db
      .select()
      .from(serialNumberNs)
      .where(eq(serialNumberNs.sn, serialNumber));

    

 //   console.log("serialNumbersFound", serialNumbersFound)

    if (serialNumbersFound.length) {
      const {id, sn, orderId, scanId} = serialNumbersFound[0];

      await db.update(serialNumberNs).set({
        parentId: null,
        status: COMPLETED_STATUS
      }).where(eq(serialNumberNs.parentId, id))

      await db.delete(serialNumberNs).where(eq(serialNumberNs.sn, serialNumber));
//      console.log("deleted sn", serialNumber)
      
      await db.insert(deleteAssignment).values({
        sn,
        orderId,
        scanId,
        email: user
      });

      console.log("sn was addeded to deleteAssignment", serialNumber)

      res.status(204).end();
    } else {
        res.status(400).json({error: `Serial number withsn ${serialNumber} is not found` })
    }

  } catch (Err) {
    res.status(500).json({ error: Err?.toString() ?? "error" });
    console.log("delete sn error", Err);
  }
});

serialNumberRouter.delete("/install/:serialNumber", auth, async (req: Request, res: Response) => {
  console.log("serialNumberRouter.delete");
  if (stop) {
    return res.status(500).json({ message: "stop" });
  }
  const params = req.params;
  const serialNumber =params["serialNumber"] || "";
//  console.log("delete serialNumber=", serialNumber)

  const user = (req as RequestExt).user.user;
//  console.log("-----save scan user", user);

  try {
    const serialNumbersFound = await db
      .select()
      .from(serialNumberNs)
      .where(eq(serialNumberNs.sn, serialNumber));

//    console.log("serialNumbersFound", serialNumbersFound)

    if (serialNumbersFound.length) {


      await db.update(serialNumberNs).set({
        parentId: null,
        status: COMPLETED_STATUS
      }) .where(eq(serialNumberNs.sn, serialNumber));

      console.log("sn was uninstall", serialNumber)

      res.status(204).end();
    } else {
        res.status(400).json({error: `Serial number withsn ${serialNumber} is not found` })
    }

  } catch (Err) {
    res.status(500).json({ error: Err?.toString() ?? "error" });
    console.log("delete sn error", Err);
  }
});

serialNumberRouter.post("/batch", auth, async(req: Request, res: Response) => {
  const body = req.body;
  console.log("----batch body", body)
  const parsedBody = BatchBodySchema.safeParse(body);
  
    if (!parsedBody.success) {
      throw new ValidationError(parsedBody.error);
    }
  
    const bodyData: BatchBody = parsedBody.data;
    console.log("---batch bodyData", bodyData);
  
    await saveBatch({batch: bodyData, res})

})

serialNumberRouter.post("/addSN", auth, async(req: Request, res: Response) => {
  const body = req.body;
  console.log("----addsn body", body)
  const parsedBody = SNBodySchema.safeParse(body);
  
    if (!parsedBody.success) {
      throw new ValidationError(parsedBody.error);
    }
  
    const bodyData: SNBody = parsedBody.data;
    console.log("---addsn bodyData", bodyData);
    try {
      if(bodyData.isClient) {
        await db.update(serialNumberNs).set({customerSN: bodyData.value}).where(eq(serialNumberNs.sn, bodyData.serialNumber))
      }
      else {
        await db.update(serialNumberNs).set({supplierSN: bodyData.value}).where(eq(serialNumberNs.sn, bodyData.serialNumber))
      }

      const serialNumber =  await getSerialNumberNByIdentNumber(bodyData.serialNumber);
      if (!serialNumber){
        return res.status(500).json("Can not save SN");
      }

      const identResult =  await getIdentResultN({serialNumber})
      if (!identResult){
        return res.status(500).json("Can not save SN");
      }

      console.log("addsn identResult", identResult)

      return res.status(200).json(identResult);

    
  } catch {
     return res.status(500).json("Can not save SN");
  }
})


export default serialNumberRouter;
