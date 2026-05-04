import prisma from "../db";

interface CourseBody {
  title?: string;
  description?: string;
  level?: string;
  duration?: string;
  price?: number;
}

function createError(message: string, status: number): never {
  const error = new Error(message);
  (error as Error & { status?: number }).status = status;
  throw error;
}

function validateCreatePayload(body: CourseBody): void {
  if (!body.title || body.title.length < 3) {
    createError("title must be at least 3 symbols", 400);
  }
  if (!body.level) {
    createError("level is required", 400);
  }
  if (!body.duration) {
    createError("duration is required", 400);
  }
  if (typeof body.price !== "number" || body.price <= 0) {
    createError("price must be positive number", 400);
  }
}

export const coursesService = {
  async getAll() {
    return prisma.course.findMany({
      orderBy: { id: "desc" },
      include: { author: { select: { id: true, username: true, email: true } } },
    });
  },

  async getById(id: number) {
    if (Number.isNaN(id)) {
      createError("invalid course id", 400);
    }
    const course = await prisma.course.findUnique({
      where: { id },
      include: { author: { select: { id: true, username: true, email: true } } },
    });
    if (!course) {
      createError("course not found", 404);
    }
    return course;
  },

  async create(authorId: number, body: CourseBody) {
    validateCreatePayload(body);

    return prisma.course.create({
      data: {
        title: body.title!,
        description: body.description || "",
        level: body.level!,
        duration: body.duration!,
        price: body.price!,
        authorId,
      },
      include: { author: { select: { id: true, username: true, email: true } } },
    });
  },

  async update(id: number, userId: number, body: CourseBody) {
    const course = await this.getById(id);
    if (course.authorId !== userId) {
      createError("you can edit only your own courses", 403);
    }
    if (body.title && body.title.length < 3) {
      createError("title must be at least 3 symbols", 400);
    }
    if (typeof body.price === "number" && body.price <= 0) {
      createError("price must be positive number", 400);
    }

    return prisma.course.update({
      where: { id },
      data: {
        title: body.title ?? course.title,
        description: body.description ?? course.description ?? "",
        level: body.level ?? course.level,
        duration: body.duration ?? course.duration,
        price: body.price ?? course.price,
      },
      include: { author: { select: { id: true, username: true, email: true } } },
    });
  },

  async remove(id: number, userId: number) {
    const course = await this.getById(id);
    if (course.authorId !== userId) {
      createError("you can delete only your own courses", 403);
    }
    await prisma.course.delete({ where: { id } });
  },
};
