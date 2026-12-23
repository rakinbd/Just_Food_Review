import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { connectDB } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import { AppError } from "@/lib/errors";

function assertSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return;
  const host = request.headers.get("host");
  if (new URL(origin).host !== host) throw new AppError("Cross-origin request blocked", 403);
}

function toResponse(error) {
  if (error instanceof ZodError) {
    const issue = error.issues[0];
    return NextResponse.json({ error: `${issue.path.join(".") || "input"}: ${issue.message}` }, { status: 422 });
  }
  if (error instanceof AppError) return NextResponse.json({ error: error.message }, { status: error.status });
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError)
    return NextResponse.json({ error: "Invalid data" }, { status: 422 });
  if (error?.code === 11000) return NextResponse.json({ error: "That record already exists" }, { status: 409 });
  if (error instanceof SyntaxError) return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  console.error(error);
  return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
}

/**
 * Wraps a route handler with origin check, authentication, role check,
 * id validation, body validation and centralised error handling.
 */
export function route({ roles, schema, rawBody = false }, handler) {
  return async (request, context) => {
    try {
      if (request.method !== "GET") assertSameOrigin(request);
      await connectDB();
      const user = await getCurrentUser();
      if (roles && !user) throw new AppError("Please log in first", 401);
      if (roles && !roles.includes(user.role)) throw new AppError("You do not have permission to do that", 403);
      const params = (await context?.params) ?? {};
      for (const [key, value] of Object.entries(params)) {
        if (key.toLowerCase().endsWith("id") && !mongoose.isValidObjectId(value)) throw new AppError("Not found", 404);
      }
      const body = schema && !rawBody ? schema.parse(await request.json()) : undefined;
      const data = await handler({ request, user, params, body });
      return NextResponse.json(data ?? { ok: true });
    } catch (error) {
      return toResponse(error);
    }
  };
}
