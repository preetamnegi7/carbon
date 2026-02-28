import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
  }

  const ext = path.extname(file.name).toLowerCase();
  if (ext !== ".pdf") {
    return NextResponse.json({ error: "Only PDF files are allowed." }, { status: 400 });
  }

  const uploadDir = path.join(process.cwd(), "public", "brochures");
  const target = path.join(uploadDir, "the-carbon-fusion-brochure.pdf");
  await fs.mkdir(uploadDir, { recursive: true });

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  await fs.writeFile(target, buffer);

  return NextResponse.json({
    file: "/brochures/the-carbon-fusion-brochure.pdf",
  });
}
