import crypto from "crypto";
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
    const code = String(body?.code || "").trim();
    const token = String(body?.token || "");
    const expiresAt = Number(body?.expiresAt || 0);

    if (!/^\d{4}$/.test(code) || !token || !expiresAt) {
      return NextResponse.json({ error: "Código inválido." }, { status: 400 });
    }

    if (Date.now() > expiresAt) {
      return NextResponse.json(
        { error: "El código ha expirado. Solicita uno nuevo." },
        { status: 400 },
      );
    }

    const expectedToken = signCode(email, code, expiresAt);
    const tokenBuffer = Buffer.from(token, "hex");
    const expectedBuffer = Buffer.from(expectedToken, "hex");

    if (
      tokenBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(tokenBuffer, expectedBuffer)
    ) {
      return NextResponse.json(
        { error: "El código ingresado es incorrecto." },
        { status: 400 },
      );
    }

    return NextResponse.json({ verified: true });
  } catch {
    return NextResponse.json(
      { error: "Error al verificar el código." },
      { status: 500 },
    );
  }
}
