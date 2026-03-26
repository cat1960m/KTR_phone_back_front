import express, { Request, Response } from "express";
import { loginSchema } from "../validators/auth";
import { signToken } from "../utils/jwt";
import { ValidationError } from "../definitions";
import { db } from "../DB";
import { users } from "../DB/schema";
import { eq } from "drizzle-orm";
import { checkPassword } from "../utils/hash";

const loginRouter = express.Router();

loginRouter.post("/", async (req: Request, res: Response) => {
  console.log("login")
  const body = req.body;
  const parsedBody = loginSchema.safeParse(body);

  if (!parsedBody.success) {
    throw new ValidationError(parsedBody.error)
  }

  const data = parsedBody.data;
  const { email , password} = data;

  const allUsers = await db.select().from(users).where(eq(users.email, email));
  if(!allUsers.length) {
    return res.status(401).json({message: `credentials are incorrect -email= ${email}`})
  }

  const user =allUsers[0];
  const result = await checkPassword(password, user?.password);

  if(!result) {
    return res.status(401).json({message:  "credentials are incorrect"})
  }

  const token = signToken({ user: email });

  res.json({ token });
  console.log("Login email=", email);
});

export default loginRouter;
