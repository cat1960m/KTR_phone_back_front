import express, { Request, Response } from "express";
import { loginSchema } from "../validators/auth";
import { ValidationError } from "../definitions";
import { hashPassword } from "../utils/hash";
import { db } from "../DB";
import { users } from "../DB/schema";

const signupRouter = express.Router();

signupRouter.post("/", async (req: Request, res: Response) => {
  const body = req.body;
  console.log("In signupRouter", body)

  const parsedBody = loginSchema.safeParse(body);

  if (!parsedBody.success) {
    throw new ValidationError(parsedBody.error);
  }

  const data = parsedBody.data;
  const { email, password } = data;
  const hashedPassword = await hashPassword(password);

  try {

    const result0 = await db.select().from(users);

    console.log("Result0", result0);


    const result = await db
      .insert(users)
      .values({
        email,
        password: hashedPassword,
      })
      .returning();

    res.status(200).json(result[0]);
  } catch (Err) {
    console.log("Err", Err?.toString());
    res.status(500).send(Err?.toString() ?? "error");
  }
});

export default signupRouter;
