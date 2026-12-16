import { FastifyReply, FastifyRequest } from "fastify";
import { TChat } from "./chat.type";
import { ChatServices } from "./chat.services";
import { randomUUID } from "crypto";
import { ok } from "../../common";

export class ChatController {
  private chatServices: ChatServices;

  constructor(chatServices: ChatServices) {
    this.chatServices = chatServices;
  }

  async sendMessage(
    req: FastifyRequest<{
      Body: {
        title: string;
        message: string;
        roomId: string;
        role: TChat["role"];
      };
    }>,
    reply: FastifyReply,
  ) {
    const { message, title = randomUUID(), role = "USER", roomId } = req.body;
    console.log({ message, title: randomUUID(), role: "USER", roomId });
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
      await this.chatServices.sendMessage(message, title, roomId, role, send);
      send("done", {});
    } catch (err) {
      send("error", { message: "Internal server error, please try again." });
    } finally {
      reply.raw.end();
    }
  }
  async getAllRoom(req: FastifyRequest, reply: FastifyReply) {
    const rooms = await this.chatServices.getAllRooms();
    return reply.code(200).send({
      data: rooms,
      message: "Success get all room",
      success: true,
    });
  }
  async getRoomsById(
    req: FastifyRequest<{ Params: { id: string } }>,
    rep: FastifyReply,
  ) {
    const { id } = req.params;
    const room = await this.chatServices.getRoomById(id);
    return rep.code(200).send({
      data: room,
      message: "Success get room",
      success: true,
    });
  }
}
