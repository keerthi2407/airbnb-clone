import crypto from "crypto";

const CHALLENGE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Excludes ambiguous 0/O, 1/I

function getSecret(): string {
  return process.env.NEXTAUTH_SECRET || "euphoria-cancel-challenge-secret";
}

function hashCode(code: string, nonce: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(`${code.toUpperCase()}:${nonce}`)
    .digest("hex");
}

function buildCaptchaSvg(code: string): string {
  const chars = code.split("");
  const width = 180;
  const height = 56;

  const letterEls = chars
    .map((ch, idx) => {
      const x = 18 + idx * 25;
      const y = 37 + ((idx % 2 === 0 ? -1 : 1) * ((idx * 3) % 5));
      const rotate = (idx % 2 === 0 ? -1 : 1) * (4 + (idx % 4) * 2);
      return `<text x="${x}" y="${y}" font-family="monospace, sans-serif" font-size="26" font-weight="700" fill="#1f2937" transform="rotate(${rotate} ${x} ${y})">${ch}</text>`;
    })
    .join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect width="100%" height="100%" rx="10" fill="#f3eef8"/>
    <line x1="8" y1="16" x2="172" y2="42" stroke="#c4b5fd" stroke-width="1.5"/>
    <line x1="12" y1="44" x2="168" y2="14" stroke="#cbd5e1" stroke-width="1.5"/>
    <circle cx="35" cy="14" r="2" fill="#a78bfa"/>
    <circle cx="145" cy="40" r="2" fill="#a78bfa"/>
    ${letterEls}
  </svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export function createCancelChallenge(): {
  svgDataUrl: string;
  challengeToken: string;
} {
  let code = "";
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) {
    code += CHARS[bytes[i] % CHARS.length];
  }

  const nonce = crypto.randomBytes(8).toString("hex");
  const exp = Date.now() + CHALLENGE_TTL_MS;
  const hash = hashCode(code, nonce);

  const payload = JSON.stringify({ hash, nonce, exp });
  const payloadB64 = Buffer.from(payload).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payloadB64)
    .digest("base64url");

  return {
    svgDataUrl: buildCaptchaSvg(code),
    challengeToken: `${payloadB64}.${sig}`,
  };
}

export function verifyCancelChallenge(
  challengeToken: unknown,
  captchaInput: unknown
): boolean {
  if (
    typeof challengeToken !== "string" ||
    typeof captchaInput !== "string" ||
    !challengeToken.includes(".")
  ) {
    return false;
  }

  const normalizedInput = captchaInput.trim().toUpperCase();
  if (normalizedInput.length !== 6) {
    return false;
  }

  const [payloadB64, sig] = challengeToken.split(".");
  if (!payloadB64 || !sig) return false;

  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(payloadB64)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return false;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    );
    if (!parsed || typeof parsed.exp !== "number" || Date.now() > parsed.exp) {
      return false;
    }
    const candidateHash = hashCode(normalizedInput, String(parsed.nonce || ""));
    const hashBuf = Buffer.from(candidateHash);
    const storedBuf = Buffer.from(String(parsed.hash || ""));
    return (
      hashBuf.length === storedBuf.length &&
      crypto.timingSafeEqual(hashBuf, storedBuf)
    );
  } catch {
    return false;
  }
}
