const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const User = require("../models/user");

const PASSWORD_RESET_TTL_MS = 30 * 60 * 1000;
const EMAIL_VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;
const PASSWORD_RESET_MESSAGE =
  "If an account exists for this email, password reset instructions will be sent.";
const VERIFICATION_RESEND_MESSAGE =
  "If the account exists and needs verification, a verification email will be sent.";

function getMailFrom() {
  return process.env.MAIL_FROM?.trim() || process.env.SMTP_FROM?.trim();
}

function createSmtpTransporter() {
  const SMTP_HOST = process.env.SMTP_HOST?.trim();
  const SMTP_PORT = process.env.SMTP_PORT?.trim();
  const SMTP_USER = process.env.SMTP_USER?.trim();
  const SMTP_PASS = process.env.SMTP_PASS;
  const mailFrom = getMailFrom();
  const port = Number(SMTP_PORT);
  const missing = [];
  if (!SMTP_HOST) missing.push("SMTP_HOST");
  if (!SMTP_PORT) missing.push("SMTP_PORT");
  if (!SMTP_USER) missing.push("SMTP_USER");
  if (!SMTP_PASS?.trim()) missing.push("SMTP_PASS");
  if (!mailFrom) missing.push("MAIL_FROM (or SMTP_FROM)");
  if (missing.length) {
    console.error(`SMTP configuration is incomplete. Missing: ${missing.join(", ")}`);
    return null;
  }

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error("SMTP configuration is invalid. SMTP_PORT must be an integer from 1 to 65535.");
    return null;
  }

  const secureSetting = process.env.SMTP_SECURE?.trim().toLowerCase();
  if (secureSetting && !["true", "false"].includes(secureSetting)) {
    console.error("SMTP configuration is invalid. SMTP_SECURE must be true or false.");
    return null;
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: secureSetting ? secureSetting === "true" : port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

function createEmailToken() {
  const token = crypto.randomBytes(32).toString("hex");
  return {
    token,
    hash: crypto.createHash("sha256").update(token).digest("hex"),
  };
}

async function sendVerificationEmail(transporter, user, token) {
  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
  const verificationUrl = new URL("/verify-email", frontendUrl);
  verificationUrl.hash = `token=${encodeURIComponent(token)}`;

  await transporter.sendMail({
    from: getMailFrom(),
    to: user.email,
    subject: "Verify your South Wollo Tourism account",
    text: `Use this link within 24 hours to verify your email:\n\n${verificationUrl.toString()}\n\nIf you did not create this account, you can ignore this email.`,
    html: `<p>Use the link below within 24 hours to verify your email:</p><p><a href="${verificationUrl.toString()}">Verify email</a></p><p>If you did not create this account, you can ignore this email.</p>`,
  });
}

exports.register = async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body || {};
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (
      typeof fullName !== "string" ||
      !fullName.trim() ||
      !normalizedEmail ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        error: "Name, valid email, and a password of at least 8 characters are required.",
      });
    }

    if (role && !["Tourist", "Service Provider"].includes(role)) {
      return res.status(400).json({ error: "Invalid account role." });
    }

    const transporter = createSmtpTransporter();
    if (!transporter) {
      return res.status(503).json({
        error: "Email verification is not configured. Please contact the site administrator.",
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ error: "A user with this email already exists." });
    }

    const verification = createEmailToken();
    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      role: role || "Tourist",
      woreda: typeof req.body?.woreda === "string" ? req.body.woreda.trim() : undefined,
      isEmailVerified: false,
      emailVerificationTokenHash: verification.hash,
      emailVerificationExpires: new Date(Date.now() + EMAIL_VERIFICATION_TTL_MS),
    });

    try {
      await sendVerificationEmail(transporter, user, verification.token);
    } catch (error) {
      console.error("Verification email delivery failed after registration:", error);
      return res.status(502).json({
        error: "Your account was created, but the verification email could not be sent. Please request a new verification email.",
        canResendVerification: true,
      });
    }

    return res.status(201).json({
      message: "Account created. Check your email and verify it before logging in.",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "A user with this email already exists." });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ error: error.message });
    }
    console.error("Registration failed:", error);
    res.status(500).json({ error: "Unable to create account. Please try again." });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!normalizedEmail || typeof password !== "string" || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    if (user.isEmailVerified === false) {
      return res.status(403).json({
        error: "Please verify your email before logging in.",
        code: "EMAIL_NOT_VERIFIED",
      });
    }
    if (user.status !== "Active") {
      return res.status(403).json({ error: "This account is not active." });
    }
    if (!process.env.JWT_SECRET) {
      console.error("Login failed: JWT_SECRET is not configured.");
      return res.status(500).json({ error: "Login is temporarily unavailable." });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login failed:", error);
    res.status(500).json({ error: "Unable to log in. Please try again." });
  }
};

exports.requestPasswordReset = async (req, res) => {
  try {
    const email =
      typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "Enter a valid email address." });
    }

    const transporter = createSmtpTransporter();
    if (!transporter) {
      return res.status(503).json({
        error: "Password reset email is not configured. Please contact the site administrator.",
      });
    }

    const user = await User.findOne({ email });
    if (!user || user.isEmailVerified === false) {
      return res.status(200).json({ message: PASSWORD_RESET_MESSAGE });
    }

    const reset = createEmailToken();
    user.passwordResetTokenHash = reset.hash;
    user.passwordResetExpires = new Date(Date.now() + PASSWORD_RESET_TTL_MS);
    await user.save();

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const resetUrl = new URL("/reset-password", frontendUrl);
    resetUrl.hash = `token=${encodeURIComponent(reset.token)}`;

    try {
      await transporter.sendMail({
        from: getMailFrom(),
        to: user.email,
        subject: "Reset your South Wollo Tourism password",
        text: `Use this link within 30 minutes to reset your password:\n\n${resetUrl.toString()}\n\nIf you did not request this, you can ignore this email.`,
        html: `<p>Use the link below within 30 minutes to reset your password:</p><p><a href="${resetUrl.toString()}">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>`,
      });
    } catch (error) {
      user.passwordResetTokenHash = undefined;
      user.passwordResetExpires = undefined;
      await user.save();
      console.error("Password reset email delivery failed:", error);
      return res.status(502).json({
        error: "Unable to send the password reset email. Please try again later.",
      });
    }

    return res.status(200).json({ message: PASSWORD_RESET_MESSAGE });
  } catch (error) {
    console.error("Password reset request failed:", error);
    return res.status(500).json({
      error: "Unable to process the password reset request. Please try again.",
    });
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const token = typeof req.body?.token === "string" ? req.body.token.trim() : "";
    if (!token) {
      return res.status(400).json({ error: "The verification link is invalid or expired." });
    }

    const emailVerificationTokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");
    const user = await User.findOne({
      emailVerificationTokenHash,
      emailVerificationExpires: { $gt: new Date() },
    }).select("+emailVerificationTokenHash +emailVerificationExpires");

    if (!user) {
      return res.status(400).json({ error: "The verification link is invalid or expired." });
    }

    user.isEmailVerified = true;
    user.emailVerificationTokenHash = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    return res.status(200).json({ message: "Your email has been verified. You can now log in." });
  } catch (error) {
    console.error("Email verification failed:", error);
    return res.status(500).json({ error: "Unable to verify your email. Please try again." });
  }
};

exports.resendVerificationEmail = async (req, res) => {
  try {
    const email =
      typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "Enter a valid email address." });
    }

    const transporter = createSmtpTransporter();
    if (!transporter) {
      return res.status(503).json({
        error: "Email verification is not configured. Please contact the site administrator.",
      });
    }

    const user = await User.findOne({ email }).select(
      "+emailVerificationTokenHash +emailVerificationExpires"
    );
    if (!user || user.isEmailVerified !== false) {
      return res.status(200).json({ message: VERIFICATION_RESEND_MESSAGE });
    }

    const previousTokenHash = user.emailVerificationTokenHash;
    const previousExpiry = user.emailVerificationExpires;
    const verification = createEmailToken();
    user.emailVerificationTokenHash = verification.hash;
    user.emailVerificationExpires = new Date(Date.now() + EMAIL_VERIFICATION_TTL_MS);
    await user.save();

    try {
      await sendVerificationEmail(transporter, user, verification.token);
    } catch (error) {
      user.emailVerificationTokenHash = previousTokenHash;
      user.emailVerificationExpires = previousExpiry;
      await user.save();
      console.error("Verification email resend failed:", error);
      return res.status(502).json({
        error: "Unable to send the verification email. Please try again later.",
      });
    }

    return res.status(200).json({ message: VERIFICATION_RESEND_MESSAGE });
  } catch (error) {
    console.error("Verification email resend failed:", error);
    return res.status(500).json({
      error: "Unable to process the verification email request. Please try again.",
    });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body || {};
    if (typeof token !== "string" || !token.trim()) {
      return res.status(400).json({ error: "The reset link is invalid or expired." });
    }
    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        error: "Choose a password with at least 8 characters.",
      });
    }

    const passwordResetTokenHash = crypto
      .createHash("sha256")
      .update(token.trim())
      .digest("hex");
    const user = await User.findOne({
      passwordResetTokenHash,
      passwordResetExpires: { $gt: new Date() },
    }).select("+passwordResetTokenHash +passwordResetExpires");

    if (!user) {
      return res.status(400).json({ error: "The reset link is invalid or expired." });
    }

    user.password = await bcrypt.hash(password, 10);
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    return res.status(200).json({
      message: "Your password has been reset. You can now log in.",
    });
  } catch (error) {
    console.error("Password reset failed:", error);
    return res.status(500).json({
      error: "Unable to reset the password. Please try again.",
    });
  }
};