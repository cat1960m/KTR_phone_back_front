import express, { Request, Response } from "express";
import dotenv from "dotenv";
import loginRouter from "./routes/login";
import signupRouter from "./routes/signup";
import scanRouter from "./routes/scan";
import serialNumberRouter from "./routes/serialNumber";

import { auth } from "./middleware/auth";
import { errorMid } from "./middleware/error";
import { RequestExt } from "./definitions";
import helmet from "helmet";
import cors from "cors";

dotenv.config();
console.log("my back new !!");

// console.log("-----DATABASE_URL", process.env.DATABASE_URL);
export let stop = false;

export const app = express();
app.use(cors()); // allow all origins
app.use(helmet());

app.use(express.json());
app.use("/login", loginRouter);
app.use("/signup", signupRouter);
app.use("/scan", scanRouter);
app.use("/sn", serialNumberRouter);

app.get("/stop", (req: Request, res: Response) => {
  stop = true;
  res.status(200).json({ Message: "STOP!!" });
});
app.get("/start", (req: Request, res: Response) => {
  stop = false;
  console.log("start received")
  res.send("<h1 style='font-size:40px;'>START!!</h1>");
});

app.get("/auth", auth, (req: Request, res: Response) => {
  const user = (req as RequestExt).user.user;

  console.log("User", user);
  res.send(`Hello ${user} from TypeScript Express1 !!`);
});
app.use(errorMid);
