import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import crypto from "crypto";

export const runtime = "nodejs";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

export async function POST(request: Request) {
  const formData = await request.formData();
  const files = formData.getAll("files");

  if (!files.length) {
    return NextResponse.json({ error: "No files uploaded." }, { status: 400 });
  }

  const uploadDir = path.join(process.cwd(), "public", "images", "products");
  await fs.mkdir(uploadDir, { recursive: true });

  const uploaded: string[] = [];

  for (const file of files) {
    if (!(file instanceof File)) {
      continue;
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const ext = path.extname(file.name) || ".webp";
    const safeName = slugify(path.basename(file.name, ext));
    const token = crypto.randomBytes(6).toString("hex");
    const filename = `${safeName || "product"}-${token}${ext}`;
    const target = path.join(uploadDir, filename);

    await fs.writeFile(target, buffer);
    uploaded.push(`/images/products/${filename}`);
  }

  return NextResponse.json({ files: uploaded });
}
