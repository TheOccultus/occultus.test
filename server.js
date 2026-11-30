import crypto from "crypto";
import fs from "fs";
import path from "path";
import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 4000;

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || "";
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "";
const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || "";
const MIN_RECHARGE_INR = 50;

const allowedOrigins = (process.env.FRONTEND_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  })
);

// Raw body is required on the webhook route so HMAC verification matches exact bytes
app.use("/api/payments/razorpay/webhook", express.raw({ type: "application/json" }));
app.use(express.json({ limit: "100kb" }));

// Replace with PostgreSQL or MongoDB in production so data persists across restarts
const usersByEmail = new Map();
const processedPaymentIds = new Set();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
}

function verifyPassword(password, storedHash) {
  const parts = String(storedHash || "").split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  const originalBuffer = Buffer.from(originalHex, "hex");
  if (derivedBuffer.length !== originalBuffer.length) return false;
  return crypto.timingSafeEqual(derivedBuffer, originalBuffer);
}

function constantTimeHexEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(Buffer.from(a, "utf8"), Buffer.from(b, "utf8"));
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, minRechargeInr: MIN_RECHARGE_INR });
});

app.post("/api/auth/signup", (req, res) => {
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  if (!name || !email.includes("@") || password.length < 8) {
    return res.status(400).json({
      error: "Name, a valid email address, and a password of at least 8 characters are required.",
    });
  }

  if (usersByEmail.has(email)) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }

  const user = {
    id: crypto.randomUUID(),
    name,
    email,
    passwordHash: hashPassword(password),
    walletBalance: 0,
    consultations: [],
  };

  usersByEmail.set(email, user);

  return res.status(201).json({
    id: user.id,
    name: user.name,
    email: user.email,
    walletBalance: user.walletBalance,
    lowBalance: user.walletBalance < MIN_RECHARGE_INR,
    consultations: user.consultations,
  });
});

app.post("/api/auth/login", (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  const user = usersByEmail.get(email);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  return res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    walletBalance: user.walletBalance,
    lowBalance: user.walletBalance < MIN_RECHARGE_INR,
    consultations: user.consultations,
  });
});

app.get("/api/account/summary", (req, res) => {
  const email = String(req.query?.email || "").trim().toLowerCase();
  const user = usersByEmail.get(email);

  if (!user) {
    return res.status(404).json({ error: "Account not found." });
  }

  return res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    walletBalance: user.walletBalance,
    lowBalance: user.walletBalance < MIN_RECHARGE_INR,
    consultations: user.consultations,
  });
});

app.post("/api/payments/razorpay/create-order", async (req, res) => {
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    return res.status(500).json({ error: "Razorpay server credentials are not configured." });
  }

  const email = String(req.body?.email || "").trim().toLowerCase();
  const amountRupees = Math.floor(Number(req.body?.amount));
  const user = usersByEmail.get(email);

  if (!user) {
    return res.status(404).json({ error: "User account not found." });
  }

  if (!Number.isFinite(amountRupees) || amountRupees < MIN_RECHARGE_INR) {
    return res.status(400).json({ error: `Minimum recharge amount is ₹${MIN_RECHARGE_INR}.` });
  }

  const authHeader = "Basic " + Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString("base64");

  try {
    const rpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountRupees * 100,
        currency: "INR",
        receipt: `occultus_${Date.now()}`,
        notes: { email },
      }),
    });

    const order = await rpRes.json();
    if (!rpRes.ok || !order?.id) {
      return res.status(502).json({ error: "Failed to create Razorpay order." });
    }

    return res.json({
      orderId: order.id,
      amount: order.amount,
      amountRupees,
      currency: order.currency,
      keyId: RAZORPAY_KEY_ID,
    });
  } catch {
    return res.status(502).json({ error: "Network error while contacting Razorpay." });
  }
});

app.post("/api/payments/razorpay/verify", (req, res) => {
  if (!RAZORPAY_KEY_SECRET) {
    return res.status(500).json({ error: "Razorpay secret is not configured." });
  }

  const email = String(req.body?.email || "").trim().toLowerCase();
  const orderId = String(req.body?.razorpay_order_id || "").trim();
  const paymentId = String(req.body?.razorpay_payment_id || "").trim();
  const signature = String(req.body?.razorpay_signature || "").trim();
  const amountRupees = Math.floor(Number(req.body?.amountRupees));
  const user = usersByEmail.get(email);

  if (!user || !orderId || !paymentId || !signature) {
    return res.status(400).json({ error: "Missing required payment verification details." });
  }

  if (!Number.isFinite(amountRupees) || amountRupees < MIN_RECHARGE_INR) {
    return res.status(400).json({ error: `Minimum credit amount is ₹${MIN_RECHARGE_INR}.` });
  }

  if (processedPaymentIds.has(paymentId)) {
    return res.json({
      verified: true,
      walletBalance: user.walletBalance,
      lowBalance: user.walletBalance < MIN_RECHARGE_INR,
    });
  }

  const expectedSignature = crypto
    .createHmac("sha256", RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  if (!constantTimeHexEqual(expectedSignature, signature)) {
    return res.status(400).json({ error: "Invalid Razorpay payment signature." });
  }

  processedPaymentIds.add(paymentId);
  user.walletBalance += amountRupees;

  return res.json({
    verified: true,
    walletBalance: user.walletBalance,
    lowBalance: user.walletBalance < MIN_RECHARGE_INR,
  });
});

app.post("/api/payments/razorpay/webhook", (req, res) => {
  if (!RAZORPAY_WEBHOOK_SECRET) {
    return res.status(500).send("Webhook secret not configured");
  }

  const signature = req.headers["x-razorpay-signature"];
  if (typeof signature !== "string") {
    return res.status(400).send("Missing signature header");
  }

  const expectedSignature = crypto
    .createHmac("sha256", RAZORPAY_WEBHOOK_SECRET)
    .update(req.body)
    .digest("hex");

  if (!constantTimeHexEqual(expectedSignature, signature)) {
    return res.status(401).send("Invalid webhook signature");
  }

  let event;
  try {
    event = JSON.parse(req.body.toString("utf8"));
  } catch {
    return res.status(400).send("Invalid JSON payload");
  }

  if (event.event === "payment.captured") {
    const payment = event.payload?.payment?.entity;
    const paymentId = String(payment?.id || "").trim();
    const amountRupees = Math.floor(Number(payment?.amount || 0) / 100);
    const email = String(payment?.notes?.email || "").trim().toLowerCase();
    const user = usersByEmail.get(email);

    if (paymentId && user && amountRupees >= MIN_RECHARGE_INR && !processedPaymentIds.has(paymentId)) {
      processedPaymentIds.add(paymentId);
      user.walletBalance += amountRupees;
    }
  }

  return res.status(200).json({ received: true });
});

// Serve built Vite frontend from dist/ when present, keeping /api routes untouched
const distDir = path.join(process.cwd(), "dist");
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(distDir, "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`Occultus backend listening on port ${PORT}`);
});
```[cite: 7]

### Quick Deploy Reminder

Make sure Render's **Build Command** runs `npm install && npm run build` so `dist/` exists when `npm start` (`node server.js`) launches[cite: 6, 7].

<ElicitationsGroup message="What would you like to do next?">
  <Elicitation label="Build command check" query="What should my Render Build Command and Start Command be when dist/ is served by server.js?"/>
  <Elicitation label="Still seeing Cannot GET /" query="I pasted this server.js and still see Cannot GET / on occultus.in. What else should I check?"/>
  <Elicitation label="Test /api/health" query="How do I verify that my /api/health and /api/payments/razorpay/webhook routes work on Render?"/>
</ElicitationsGroup>