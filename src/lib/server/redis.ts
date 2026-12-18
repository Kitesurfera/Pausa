import "server-only";
import type { RedisConfig } from "./env";

/**
 * Cliente mínimo para la API REST de Redis de Upstash (también la usa la integración
 * de Vercel). Funciona en funciones serverless sin conexiones persistentes.
 */
export type RedisArg = string | number;

interface RedisReply {
  result?: unknown;
  error?: string;
}

export class RedisRest {
  constructor(private readonly config: RedisConfig) {}

  private async post(path: string, body: unknown): Promise<unknown> {
    const response = await fetch(`${this.config.url}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.config.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    if (!response.ok) {
      throw new Error(`Redis respondió ${response.status}`);
    }
    return response.json();
  }

  async command<T = unknown>(...args: RedisArg[]): Promise<T> {
    const reply = (await this.post("", args)) as RedisReply;
    if (reply.error) throw new Error(`Redis: ${reply.error}`);
    return reply.result as T;
  }

  async pipeline(commands: RedisArg[][]): Promise<unknown[]> {
    if (commands.length === 0) return [];
    const replies = (await this.post("/pipeline", commands)) as RedisReply[];
    return replies.map((reply) => {
      if (reply.error) throw new Error(`Redis: ${reply.error}`);
      return reply.result;
    });
  }
}
