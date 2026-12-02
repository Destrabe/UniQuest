import crypto from "crypto";
import nodemailer from "nodemailer";
import { NextResponse } from "next/server";

function signCode(email, code, expiresAt) {
  const secret = process.env.OTP_SECRET || "uniquest-otp-fallback-secret";
  return crypto
    .createHmac("sha256", secret)
    .update(`${email}:${code}:${expiresAt}`)
    .digest("hex");
}

export async function POST(request) {
  try {
    const body = await request.json();
    const email = String(body?.email || "")
      .trim()
      .toLowerCase();
    const username = String(body?.username || "").trim();

    if (!email.endsWith("@utp.edu.pe")) {
      return NextResponse.json(
        { error: "Usa tu correo institucional (@utp.edu.pe)." },
        { status: 400 },
      );
    }

    const code = String(crypto.randomInt(1000, 10000));
    const expiresAt = Date.now() + 5 * 60 * 1000;
    const token = signCode(email, code, expiresAt);

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.SMTP_EMAIL,
        pass: process.env.SMTP_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: `"UniQuest UTP" <${process.env.SMTP_EMAIL}>`,
      to: email,
      subject: `${code} es tu código de verificación en UniQuest`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 440px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px;">
          <h2 style="color: #0f172a; margin: 0 0 8px;">Verifica tu correo institucional</h2>
          <p style="color: #64748b; font-size: 14px; margin: 0 0 20px;">
            Hola ${username || "estudiante"}, usa este código de 4 dígitos para completar tu registro en UniQuest:
          </p>
          <div style="background: #f1f5f9; border-radius: 12px; padding: 16px; text-align: center; font-size: 32px; font-weight: 800; letter-spacing: 10px; color: #4f46e5;">
            ${code}
          </div>
          <p style="color: #94a3b8; font-size: 12px; margin: 16px 0 0;">
            Este código expira en 5 minutos. Si no solicitaste esta cuenta, ignora este mensaje.
          </p>
        </div>
      `,
    });

    return NextResponse.json({ token, expiresAt });
  } catch {
    return NextResponse.json(
      {
        error:
          "No se pudo enviar el código al correo. Verifica la configuración SMTP.",
      },
      { status: 500 },
    );
  }
}
