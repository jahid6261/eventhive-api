import jwt from "jsonwebtoken";
import config from "../config";
import type { IJwtPayload } from "../modules/auth/interface";

const generateToken = (payload: IJwtPayload): string => {
  const secret = config.jwt_secret;

  if (!secret) {
    throw new Error("JWT_SECRET is missing");
  }

  return jwt.sign(payload, secret, {
    expiresIn: "1d",
  });
};

const verifyToken = (token: string): IJwtPayload => {
  const secret = config.jwt_secret;

  if (!secret) {
    throw new Error("JWT_SECRET is missing");
  }

  return jwt.verify(token, secret) as IJwtPayload;
};

export const jwtHelpers = {
  generateToken,
  verifyToken,
};