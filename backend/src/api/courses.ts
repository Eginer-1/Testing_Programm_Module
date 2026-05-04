import express, { type Request, type Response } from "express";
import { requireAuth } from "../middlewares/require-auth";
import { coursesService } from "../services/courses.service";

interface CourseBody {
  title?: string;
  description?: string;
  level?: string;
  duration?: string;
  price?: number;
}

const router = express.Router();

router.get("/", async (_req: Request, res: Response) => {
  const courses = await coursesService.getAll();
  return res.status(200).json({ courses });
});

router.get("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const course = await coursesService.getById(id);
  return res.status(200).json({ course });
});

router.post("/", requireAuth, async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const course = await coursesService.create(req.user.id, req.body);
  return res.status(201).json({ course });
});

router.put("/:id", requireAuth, async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const id = Number(req.params.id);
  const course = await coursesService.update(id, req.user.id, req.body);
  return res.status(200).json({ course });
});

router.delete("/:id", requireAuth, async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const id = Number(req.params.id);
  await coursesService.remove(id, req.user.id);
  return res.status(200).json({ message: "Course deleted." });
});

export default router;
