import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { User } from "../types/user.js";

const JWT_SECRET = process.env.JWT_SECRET ?? "secret";

declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

interface JwtPayload {
  sub: string;
  email: string;
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    res.status(401).json({ error: "Authorization required" });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    req.user = {
      id: decoded.sub,
      email: decoded.email
    };
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}
