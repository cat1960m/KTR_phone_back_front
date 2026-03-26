import { Request, Response, NextFunction } from "express";
import { ValidationError } from "../definitions";
export const errorMid = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.log("IN errorMid =+++++++", err.message,  err.details, "+++++");

  if (err instanceof ValidationError) {
    return res.status(err.status).json({
      message: err.message,
      errors: err.details,
    });
  }

  return res.status(500).json({
    message: "Internal server error",
    error: err.toString(),
  });
};
