import bcrypt from "bcrypt";
import prisma from "../db";
import { hashPass } from "../utils/hashPass";
import { signToken } from "../utils/jwt";

interface AuthBody {
  username?: string;
  email?: string;
  password?: string;
}

function validationError(message: string): never {
  const error = new Error(message);
  (error as Error & { status?: number }).status = 400;
  throw error;
}

export const authService = {
  async register(body: AuthBody) {
    const { username, email, password } = body;
    if (!username || !email || !password) {
      validationError("username, email and password are required");
    }

    const exists = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });

    if (exists) {
      validationError("user with this email or username already exists");
    }

    const hashedPassword = await hashPass(password);
    const user = await prisma.user.create({
      data: { username, email, password: hashedPassword },
      select: { id: true, username: true, email: true, role: true },
    });

    const token = signToken({ userId: user.id, email: user.email });
    return { user, token };
  },

  async login(body: AuthBody) {
    const { email, password } = body;
    if (!email || !password) {
      validationError("email and password are required");
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      validationError("invalid email or password");
    }

    const isMatched = await bcrypt.compare(password, user.password);
    if (!isMatched) {
      validationError("invalid email or password");
    }

    const token = signToken({ userId: user.id, email: user.email });
    return {
      token,
      user: { id: user.id, email: user.email, username: user.username, role: user.role },
    };
  },

  async getUserById(id: number) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, username: true, role: true },
    });
    if (!user) {
      const error = new Error("user not found");
      (error as Error & { status?: number }).status = 404;
      throw error;
    }
    return user;
  },
};
