import type { IncomingMessage, ServerResponse } from 'node:http';

type Request = IncomingMessage & { body?: string | { messages?: unknown[] } };
type Response = ServerResponse & {
  status(code: number): Response;
  json(value: unknown): Response;
};

export default function handler(req: Request, res: Response): Promise<void>;
