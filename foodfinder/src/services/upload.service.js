import { randomUUID } from "node:crypto";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import { uploadToCloudinary, cloudinaryEnabled } from "@/lib/cloudinary";
import { AppError } from "@/lib/errors";
import { MAX_IMAGE_BYTES } from "@/constants";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");
const TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** Trust the file's bytes, not the name or MIME type the client sent. */
function detectType(buffer) {
  if (buffer.length > 12) {
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "jpg";
    if (buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "png";
    if (buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return "webp";
  }
  return null;
}

export async function saveImage(file) {
  if (!file || typeof file.arrayBuffer !== "function") throw new AppError("Choose an image");
  if (file.size > MAX_IMAGE_BYTES) throw new AppError("Images must be 4 MB or smaller", 413);
  const buffer = Buffer.from(await file.arrayBuffer());
  const type = detectType(buffer);
  if (!type) throw new AppError("Only JPG, PNG or WebP images are allowed", 415);
  if (cloudinaryEnabled()) return uploadToCloudinary(buffer);
  if (process.env.NODE_ENV === "production" && !(process.env.APP_URL || "").includes("localhost"))
    throw new AppError("Image storage is not configured", 503);
  const name = `${randomUUID()}.${type}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), buffer);
  return `/api/files/${name}`;
}

export async function readImage(name) {
  const match = /^[a-f0-9-]+\.(jpg|png|webp)$/.exec(name);
  if (!match) return null;
  try {
    return { buffer: await readFile(path.join(UPLOAD_DIR, name)), type: TYPES[match[1]] };
  } catch {
    return null;
  }
}
