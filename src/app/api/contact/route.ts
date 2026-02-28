import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

type ContactPayload = {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
  productName?: string;
  pageUrl?: string;
};

const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export async function POST(request: Request) {
  let body: ContactPayload;

  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = (body.name || "").trim();
  const email = (body.email || "").trim();
  const phone = (body.phone || "").trim();
  const message = (body.message || "").trim();
  const productName = (body.productName || "").trim();
  const pageUrl = (body.pageUrl || "").trim();

  if (!name || !email || !message) {
    return NextResponse.json(
      { error: "Name, email, and message are required." },
      { status: 400 }
    );
  }

  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  }

  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = Number(process.env.SMTP_PORT || "465");
  const smtpSecure = String(process.env.SMTP_SECURE || "true").toLowerCase() === "true";
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const toEmail =
    process.env.CONTACT_TO_EMAIL ||
    process.env.NEXT_PUBLIC_CONTACT_EMAIL ||
    smtpUser;
  const fromEmail = process.env.SMTP_FROM_EMAIL || smtpUser;
  const invalidPlaceholder =
    String(smtpPass || "").startsWith("REPLACE_") ||
    String(smtpUser || "").startsWith("REPLACE_") ||
    String(toEmail || "").startsWith("REPLACE_") ||
    String(fromEmail || "").startsWith("REPLACE_");

  if (!smtpHost || !smtpUser || !smtpPass || !toEmail || !fromEmail || invalidPlaceholder) {
    return NextResponse.json(
      {
        error:
          "Email service is not configured. Set SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_FROM_EMAIL, and CONTACT_TO_EMAIL.",
      },
      { status: 500 }
    );
  }

  const subject = productName
    ? `Website inquiry: ${productName}`
    : "Website inquiry: Carbon Fusion";

  const lines = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone || "-"}`,
    `Product: ${productName || "-"}`,
    `Page: ${pageUrl || "-"}`,
    "",
    "Message:",
    message,
  ];

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: `Carbon Fusion Website <${fromEmail}>`,
      to: toEmail,
      replyTo: email,
      subject,
      text: lines.join("\n"),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to send inquiry email right now. Please try again." },
      { status: 502 }
    );
  }
}
