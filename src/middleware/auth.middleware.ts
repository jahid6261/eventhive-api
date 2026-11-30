import type { RequestHandler, Request, Response, NextFunction } from "express";
import { jwtHelpers } from "../utils/jwt";
import type { IJwtPayload } from "../modules/auth/interface";

const verifyToken: RequestHandler = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      res.status(401).json({
        success: false,
        message: "Access denied! Token not found.",
      });
      return;
    }

    
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : authHeader;

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Invalid authorization header.",
      });
      return;
    }

    const decoded = jwtHelpers.verifyToken(token);

    req.user = decoded as IJwtPayload;

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

const authorizedRoles = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "Forbidden: You don't have access!",
      });
      return;
    }

    next();
  };
};

export const authMiddleware = {
  verifyToken,
  authorizedRoles,
};