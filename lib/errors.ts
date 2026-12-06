import { ZodError } from "zod";

export class RequestError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function errorDetails(error: unknown) {
  if (error instanceof RequestError) return { status: error.status, message: error.message };
  if (error instanceof ZodError) return {
    status: 400,
    message: error.issues[0]?.message ?? "Check the submitted fields.",
  };
  console.error(error);
  return { status: 500, message: "Something went wrong. Please try again." };
}

export function apiError(error: unknown) {
  const { status, message } = errorDetails(error);
  return Response.json({ error: message }, { status });
}

export async function jsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new RequestError(400, "Send a valid JSON request body.");
  }
}
