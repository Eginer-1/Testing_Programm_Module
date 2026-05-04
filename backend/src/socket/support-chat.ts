import { Server, type Socket } from "socket.io";
import { verifyToken } from "../utils/jwt";
import prisma from "../db";

type Role = "user" | "manager";

interface SupportMessage {
  id: string;
  roomId: string;
  senderType: Role | "system";
  senderName: string;
  text: string;
  createdAt: string;
}

interface RoomMeta {
  roomId: string;
  ticketId: number;
  userId: number;
  userEmail: string;
  unreadCount: number;
  updatedAt: string;
}

const MANAGERS_ROOM = "support:managers";
const AUTH_COOKIE_NAME = "access_token";
const MAX_HISTORY = 60;

function ticketRoomId(ticketId: number): string {
  return `support:ticket:${ticketId}`;
}

function parseTicketId(roomId: string): number | null {
  const parts = roomId.split(":");
  if (parts.length !== 3) return null;
  const id = Number(parts[2]);
  return Number.isNaN(id) ? null : id;
}

function parseCookies(cookieHeader?: string): Record<string, string> {
  if (!cookieHeader) return {};
  return cookieHeader.split(";").reduce<Record<string, string>>((acc, chunk) => {
    const [rawKey, ...rawValue] = chunk.trim().split("=");
    if (!rawKey) return acc;
    acc[rawKey] = decodeURIComponent(rawValue.join("="));
    return acc;
  }, {});
}

function getSocketUser(socket: Socket): { userId: number; email: string } {
  const cookies = parseCookies(socket.handshake.headers.cookie);
  const token = cookies[AUTH_COOKIE_NAME];
  if (!token) throw new Error("Unauthorized socket");
  const payload = verifyToken(token);
  return { userId: payload.userId, email: payload.email };
}

async function emitRooms(io: Server): Promise<void> {
  const tickets = await prisma.supportTicket.findMany({
    where: { status: { not: "CLOSED" } },
    include: { user: { select: { id: true, email: true } } },
    orderBy: { updatedAt: "desc" },
  });
  const rooms: RoomMeta[] = tickets.map((ticket) => ({
    roomId: ticketRoomId(ticket.id),
    ticketId: ticket.id,
    userId: ticket.user.id,
    userEmail: ticket.user.email,
    unreadCount: ticket.unreadCount,
    updatedAt: ticket.updatedAt.toISOString(),
  }));
  io.to(MANAGERS_ROOM).emit("support:rooms", rooms);
}

async function joinManagerToTicketRooms(socket: Socket): Promise<void> {
  const tickets = await prisma.supportTicket.findMany({
    where: { status: { not: "CLOSED" } },
    select: { id: true },
  });
  tickets.forEach((ticket) => socket.join(ticketRoomId(ticket.id)));
}

async function emitHistory(socket: Socket, ticketId: number): Promise<void> {
  const messages = await prisma.supportMessage.findMany({
    where: { ticketId },
    orderBy: { createdAt: "asc" },
    take: MAX_HISTORY,
  });
  socket.emit("support:history", {
    roomId: ticketRoomId(ticketId),
    messages: messages.map((message) => ({
      id: String(message.id),
      roomId: ticketRoomId(ticketId),
      senderType: message.senderType.toLowerCase(),
      senderName: message.senderName,
      text: message.text,
      createdAt: message.createdAt.toISOString(),
    })),
  });
}

export function registerSupportChat(io: Server): void {
  io.on("connection", (socket: Socket) => {
    let role: Role | null = null;
    let activeRoomId: string | null = null;
    let authUser: { userId: number; email: string } | null = null;

    socket.on(
      "support:join",
      async (payload: { role?: Role }, callback: (ack: object) => void) => {
        try {
          authUser = getSocketUser(socket);
          const nextRole = payload?.role;
          if (!nextRole) {
            callback({ ok: false, message: "Role is required" });
            return;
          }

          if (nextRole === "manager") {
            const currentUser = await prisma.user.findUnique({
              where: { id: authUser.userId },
              select: { role: true },
            });
            if (!currentUser || (currentUser.role !== "MANAGER" && currentUser.role !== "ADMIN")) {
              callback({ ok: false, message: "Manager role is required" });
              return;
            }
            role = "manager";
            socket.join(MANAGERS_ROOM);
            await joinManagerToTicketRooms(socket);
            await emitRooms(io);
            callback({ ok: true, role: "manager" });
            return;
          }

          role = "user";
          const ticket = await prisma.supportTicket.upsert({
            where: { userId: authUser.userId },
            update: { status: "OPEN" },
            create: { userId: authUser.userId, status: "OPEN" },
          });
          activeRoomId = ticketRoomId(ticket.id);
          socket.join(activeRoomId);
          io.to(MANAGERS_ROOM).emit("support:new-room", { roomId: activeRoomId });
          await emitHistory(socket, ticket.id);
          await emitRooms(io);
          callback({ ok: true, role: "user", roomId: activeRoomId });
        } catch (error) {
          callback({ ok: false, message: error instanceof Error ? error.message : "Join failed" });
        }
      },
    );

    socket.on(
      "support:open-room",
      async (payload: { roomId?: string }, callback: (ack: object) => void) => {
        if (role !== "manager") {
          callback({ ok: false, message: "Managers only" });
          return;
        }
        const roomId = payload?.roomId;
        const ticketId = roomId ? parseTicketId(roomId) : null;
        if (!roomId || !ticketId) {
          callback({ ok: false, message: "Room not found" });
          return;
        }
        const ticket = await prisma.supportTicket.findUnique({ where: { id: ticketId } });
        if (!ticket) {
          callback({ ok: false, message: "Room not found" });
          return;
        }
        activeRoomId = roomId;
        socket.join(roomId);
        await prisma.supportTicket.update({
          where: { id: ticketId },
          data: { unreadCount: 0, status: "IN_PROGRESS" },
        });
        await emitRooms(io);
        await emitHistory(socket, ticketId);
        callback({ ok: true, roomId });
      },
    );

    socket.on(
      "support:message",
      async (payload: { roomId?: string; text?: string }, callback: (ack: object) => void) => {
        if (!role || !authUser) {
          callback({ ok: false, message: "Join required" });
          return;
        }
        const text = payload?.text?.trim();
        if (!text) {
          callback({ ok: false, message: "Message is empty" });
          return;
        }

        const roomId = role === "user" ? activeRoomId : payload?.roomId || activeRoomId;
        const ticketId = roomId ? parseTicketId(roomId) : null;
        if (!roomId || !ticketId) {
          callback({ ok: false, message: "Room not selected" });
          return;
        }

        const savedMessage = await prisma.supportMessage.create({
          data: {
            ticketId,
            senderType: role === "user" ? "USER" : "MANAGER",
            senderName: role === "user" ? authUser.email : "Менеджер",
            text,
          },
        });
        await prisma.supportTicket.update({
          where: { id: ticketId },
          data: {
            unreadCount: role === "user" ? { increment: 1 } : 0,
            status: role === "user" ? "OPEN" : "IN_PROGRESS",
          },
        });
        const message: SupportMessage = {
          id: String(savedMessage.id),
          roomId,
          senderType: role,
          senderName: savedMessage.senderName,
          text: savedMessage.text,
          createdAt: savedMessage.createdAt.toISOString(),
        };
        io.to(roomId).emit("support:message", message);
        await emitRooms(io);
        callback({ ok: true });
      },
    );

    socket.on("support:close-chat", async (payload: { roomId?: string }, callback: (ack: object) => void) => {
      if (!role || !authUser) {
        callback({ ok: false, message: "Join required" });
        return;
      }
      if (role !== "manager") {
        callback({ ok: false, message: "Only manager/admin can close chat" });
        return;
      }

      const roomId = payload?.roomId || activeRoomId;
      const ticketId = roomId ? parseTicketId(roomId) : null;
      if (!roomId || !ticketId) {
        callback({ ok: false, message: "Room not selected" });
        return;
      }

      const ticket = await prisma.supportTicket.findUnique({ where: { id: ticketId } });
      if (!ticket) {
        callback({ ok: false, message: "Ticket not found" });
        return;
      }

      await prisma.supportMessage.deleteMany({ where: { ticketId } });
      await prisma.supportTicket.update({
        where: { id: ticketId },
        data: { status: "CLOSED", unreadCount: 0 },
      });

      io.to(roomId).emit("support:chat-closed", { roomId });
      await emitRooms(io);
      callback({ ok: true });
    });
  });
}
