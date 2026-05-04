import express, { type Request, type Response } from "express";
import { authService } from "../services/auth.service";
import { requireAuth } from "../middlewares/require-auth";

interface AuthBody {
  username?: string;
  email?: string;
  password?: string;
}

const router = express.Router();
const AUTH_COOKIE_NAME = "access_token";
const isProduction = process.env.NODE_ENV === "production";

function setAuthCookie(res: Response, token: string): void {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

router.post("/register", async (req: Request<{}, {}, AuthBody>, res: Response) => {
  const result = await authService.register(req.body);
  setAuthCookie(res, result.token);
  return res.status(201).json({ user: result.user });
});

router.post("/login", async (req: Request<{}, {}, AuthBody>, res: Response) => {
  const result = await authService.login(req.body);
  setAuthCookie(res, result.token);
  return res.status(200).json({ user: result.user });
});

router.get("/me", requireAuth, async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const user = await authService.getUserById(req.user.id);
  return res.status(200).json({ user });
});

router.post("/logout", (_req: Request, res: Response) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
  });
  return res.status(200).json({ message: "Logout success." });
});

export default router;
