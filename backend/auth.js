const express = require("express");
const crypto = require("node:crypto");

const router = express.Router();

const COOKIE_NAME = "infrapilot_session";
const SESSION_TTL = 8 * 60 * 60 * 1000;
const LOGIN_WINDOW = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

const sessions = new Map();
const loginAttempts = new Map();

const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
  "http://localhost:5175",
  "http://127.0.0.1:5175"
]);

const secureCookie = process.env.NODE_ENV === "production";

function parseCookies(req) {
  const cookies = {};
  const header = req.headers.cookie || "";

  for (const part of header.split(";")) {
    const index = part.indexOf("=");

    if (index > 0) {
      const key = part.slice(0, index).trim();
      const value = part.slice(index + 1).trim();
      cookies[key] = value;
    }
  }

  return cookies;
}

function setSessionCookie(res, sessionId) {
  const parts = [
    `${COOKIE_NAME}=${sessionId}`,
    "HttpOnly",
    "SameSite=Strict",
    "Path=/",
    `Max-Age=${SESSION_TTL / 1000}`
  ];

  if (secureCookie) parts.push("Secure");

  res.setHeader("Set-Cookie", parts.join("; "));
}

function clearSessionCookie(res) {
  const parts = [
    `${COOKIE_NAME}=`,
    "HttpOnly",
    "SameSite=Strict",
    "Path=/",
    "Max-Age=0"
  ];

  if (secureCookie) parts.push("Secure");

  res.setHeader("Set-Cookie", parts.join("; "));
}

function verifyPassword(password, storedHash) {
  try {
    const parts = storedHash.split("$");

    if (
      parts.length !== 3 ||
      parts[0] !== "scrypt" ||
      !/^[a-f0-9]{32}$/.test(parts[1]) ||
      !/^[a-f0-9]{128}$/.test(parts[2])
    ) {
      return false;
    }

    const expected = Buffer.from(parts[2], "hex");
    const actual = crypto.scryptSync(password, parts[1], 64);

    return crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

function requireCsrf(req, res, next) {
  const origin = req.get("Origin");
  const requestedWith = req.get("X-Requested-With");

  if (
    !origin ||
    !allowedOrigins.has(origin) ||
    requestedWith !== "XMLHttpRequest"
  ) {
    return res.status(403).json({
      success: false,
      message: "Request origin validation failed"
    });
  }

  next();
}

function requireAdmin(req, res, next) {
  const cookies = parseCookies(req);
  const sessionId = cookies[COOKIE_NAME];
  const session = sessionId ? sessions.get(sessionId) : null;

  if (!session || session.expiresAt < Date.now()) {
    if (sessionId) sessions.delete(sessionId);

    clearSessionCookie(res);

    return res.status(401).json({
      success: false,
      message: "Admin authentication required"
    });
  }

  req.admin = { username: session.username };

  requireCsrf(req, res, next);
}

router.post("/login", requireCsrf, (req, res) => {
  res.setHeader("Cache-Control", "no-store");

  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();

  let attempt = loginAttempts.get(ip);

  if (!attempt || now > attempt.resetAt) {
    attempt = { count: 0, resetAt: now + LOGIN_WINDOW };
  }

  if (attempt.count >= MAX_ATTEMPTS) {
    loginAttempts.set(ip, attempt);

    return res.status(429).json({
      success: false,
      message: "Too many login attempts. Try again later."
    });
  }

  attempt.count += 1;
  loginAttempts.set(ip, attempt);

  const { username, password } = req.body || {};

  const expectedUsername = process.env.ADMIN_USERNAME;
  const storedHash = process.env.ADMIN_PASSWORD_HASH;

  if (!expectedUsername || !storedHash) {
    return res.status(500).json({
      success: false,
      message: "Admin authentication is not configured"
    });
  }

  const valid =
    typeof username === "string" &&
    typeof password === "string" &&
    username === expectedUsername &&
    verifyPassword(password, storedHash);

  if (!valid) {
    return res.status(401).json({
      success: false,
      message: "Invalid username or password"
    });
  }

  loginAttempts.delete(ip);

  const sessionId = crypto.randomBytes(32).toString("hex");

  sessions.set(sessionId, {
    username: expectedUsername,
    expiresAt: now + SESSION_TTL
  });

  setSessionCookie(res, sessionId);

  res.json({
    success: true,
    username: expectedUsername
  });
});

router.get("/session", (req, res) => {
  res.setHeader("Cache-Control", "no-store");

  const sessionId = parseCookies(req)[COOKIE_NAME];
  const session = sessionId ? sessions.get(sessionId) : null;

  if (!session || session.expiresAt < Date.now()) {
    if (sessionId) sessions.delete(sessionId);

    clearSessionCookie(res);

    return res.json({ authenticated: false });
  }

  res.json({
    authenticated: true,
    username: session.username
  });
});

router.post("/logout", requireAdmin, (req, res) => {
  const sessionId = parseCookies(req)[COOKIE_NAME];

  if (sessionId) sessions.delete(sessionId);

  clearSessionCookie(res);

  res.json({ success: true });
});

module.exports = {
  router,
  requireAdmin
};
