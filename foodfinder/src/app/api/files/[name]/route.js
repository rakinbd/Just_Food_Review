import { readImage } from "@/services/upload.service";

export async function GET(_request, { params }) {
  const image = await readImage((await params).name);
  if (!image) return new Response("Not found", { status: 404 });
  return new Response(image.buffer, { headers: { "Content-Type": image.type, "Cache-Control": "public, max-age=31536000, immutable" } });
}
