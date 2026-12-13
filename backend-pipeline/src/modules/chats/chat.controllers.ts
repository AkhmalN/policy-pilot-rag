import { FastifyReply, FastifyRequest } from "fastify";
import { TChat } from "./chat.type";
import { ChatServices } from "./chat.services";
import { randomUUID } from "crypto";

export class ChatController {
  private chatServices: ChatServices;

  constructor(chatServices: ChatServices) {
    this.chatServices = chatServices;
  }

  async sendMessage(
    req: FastifyRequest<{
      Body: { title: string; message: string; role: TChat["role"] };
    }>,
    reply: FastifyReply,
  ) {
    const { message, title = randomUUID(), role = "USER" } = req.body;
    // writeHead ke reply.raw menggantikan seluruh header, jadi header CORS
    // yang sudah diset plugin @fastify/cors harus disalin manual
    const corsHeaders = Object.fromEntries(
      Object.entries(reply.getHeaders()).filter(
        (entry): entry is [string, string | string[]] => entry[1] != null,
      ),
    );
    reply.raw.writeHead(200, {
      ...corsHeaders,
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });

    const send = (event: string, data: unknown) => {
      reply.raw.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    try {
      const room = await this.chatServices.createRoom(title);
      send("room", { roomId: room.id });

      await this.chatServices.sendMessage(room.id, message, role, send);

      send("done", {});
    } catch (err) {
      send("error", { message: (err as Error).message });
    } finally {
      reply.raw.end();
    }
  }
}
