import express, { Request, Response } from "express";
import { auth } from "../middleware/auth";
import { RequestExt } from "../definitions";
import { stop } from "../app";
import { db } from "../DB";
import { serialNumbers } from "../DB/schema";
import { deleteAssignment } from "../DB/schema";

import { eq } from "drizzle-orm";
const serialNumberRouter = express.Router();

serialNumberRouter.delete("/:id", auth, async (req: Request, res: Response) => {
  console.log("serialNumberRouter.delete");
  if (stop) {
    return res.status(500).json({ message: "stop" });
  }
  const params = req.params;
  const id = parseInt(params["id"] || "");
  console.log("delete id=", id)

  const user = (req as RequestExt).user.user;
  console.log("-----save scan user", user);

  try {
    const serialNumbersFound = await db
      .select()
      .from(serialNumbers)
      .where(eq(serialNumbers.id, id));

    console.log("serialNumbersFound", serialNumbersFound)

    if (serialNumbersFound.length) {
      await db.delete(serialNumbers).where(eq(serialNumbers.id, id));
      console.log("deleted sn", id)
      const {sn, orderId, scanId} = serialNumbersFound[0];
      await db.insert(deleteAssignment).values({
        sn,
        orderId,
        scanId,
        email: user
      });

      console.log("sn was addeded to deleteAssignment", id)

      res.status(204).end();
    } else {
        res.status(400).json({error: `Serial number with id ${id} is not found` })
    }

  } catch (Err) {
    res.status(500).json({ error: Err?.toString() ?? "error" });
    console.log("delete sn error", Err);
  }
});


export default serialNumberRouter;
