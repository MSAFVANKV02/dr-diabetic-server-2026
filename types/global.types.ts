import type { Request } from "express";
import type { AuthUserPayload } from "../models/auth/type.js";

declare global {
  namespace Express {
    interface Request {
      user?: AuthUserPayload;
    }
  }
}

export type AuthenticatedRequest = Request;
