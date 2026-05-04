import { type NextFunction, type Request, type Response } from "express";
import { verifyToken } from "../utils/jwt";

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = req.cookies?.access_token || "";

  if (!token) {
    const error = new Error("Unauthorized");
    (error as Error & { status?: number }).status = 401;
    throw error;
  }

  const payload = verifyToken(token);
  req.user = { id: payload.userId, email: payload.email };
  next();
}
