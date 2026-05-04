import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import http from "http";
import { Server } from "socket.io";
import authRouter from "./api/auth";
import coursesRouter from "./api/courses";
import { errorHandler } from "./middlewares/error-handler";
import { notFoundHandler } from "./middlewares/not-found";
import { registerSupportChat } from "./socket/support-chat";

const app = express();
const PORT = Number(process.env.PORT || 3000);
const server = http.createServer(app);

app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: "http://localhost:5173", credentials: true }));

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/courses", coursesRouter);
app.use(notFoundHandler);
app.use(errorHandler);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

registerSupportChat(io);

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
