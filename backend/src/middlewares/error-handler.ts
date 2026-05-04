import { type NextFunction, type Request, type Response } from "express";

export function errorHandler(
  error: Error & { status?: number },
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const status = error.status || 500;
  const message = error.message || "Internal server error";
  res.status(status).json({ message });
}
