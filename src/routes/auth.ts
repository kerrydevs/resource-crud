import { Router, Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { findUserByEmail } from "../repositories/userRepository.js";
import type { LoginInput } from "../types/user.js";
import type { User } from "../types/user.js";

export const authRouter = Router();

const JWT_SECRET = process.env.JWT_SECRET ?? "secret";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? "1d";

export function signToken(user: User): string {
  return jwt.sign(
    { sub: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions
  );
}

authRouter.post("/login", async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body as LoginInput;
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!email || !password) {
      res.status(400).json({ error: "email and password are required" });
      return;
    }

    const userRow = await findUserByEmail(email);
    if (!userRow) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const match = await bcrypt.compare(password, userRow.password_hash);
    if (!match) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const user: User = {
      id: userRow.id,
      email: userRow.email,
      created_at: new Date(userRow.created_at),
      updated_at: new Date(userRow.updated_at),
    };
    const token = signToken(user);
    res.json({ token, user });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Login failed" });
  }
});
