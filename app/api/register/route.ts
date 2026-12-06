import { registerAccount } from "@/lib/accounts";
import { apiError, jsonBody } from "@/lib/errors";

export async function POST(request: Request) {
  try {
    const user = await registerAccount(await jsonBody(request));
    return Response.json({ user }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
