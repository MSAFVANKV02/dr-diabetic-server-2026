import jwt from "jsonwebtoken";

const DEFAULT_JWT_EXPIRY = "7d";

export const generateToken = (
  payload,
  expiresIn = process.env.JWT_EXPIRES_IN || DEFAULT_JWT_EXPIRY,
) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured in environment variables");
  }

  return jwt.sign(payload, secret, {
    expiresIn: expiresIn || DEFAULT_JWT_EXPIRY,
  });
};
