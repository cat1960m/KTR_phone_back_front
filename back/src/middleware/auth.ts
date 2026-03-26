import {Request, Response, NextFunction} from "express";
import { verifyToken } from "../utils/jwt";

export const auth =(req:Request, res: Response, next: NextFunction) => {
    const header =req.headers.authorization;
    const token = header?.split(" ")?.[1];
    if(!token) {
        return res.status(401).json({ message: "No token provided" });
    }

    try {
    const decoded = verifyToken(token);
    (req as any).user = decoded;
    next();
  } catch {
    return res.status(403).json({ message: "Invalid token" });
  }
}