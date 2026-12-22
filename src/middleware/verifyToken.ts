import type { NextFunction, Request, Response } from "express";
import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose";

interface UserPayload extends JWTPayload {
  sub: string;
  email?: string;
  name?: string;
  emailVerified?: boolean;
  role?: "customer" | "manager" | "admin";
  status?: "active" | "inactive";
}

declare global {
  namespace Express {
    interface Request {
      user?: UserPayload;
    }
  }
}

const FRONTEND_URL = process.env.FRONTEND_URL!;

const JWKS = createRemoteJWKSet(new URL(`${FRONTEND_URL}/api/auth/jwks`));

export const verifyJWT = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authorization = req.headers.authorization;
    console.log("Token: ", authorization);

    if (!authorization?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access.",
      });
    }

    const token = authorization.split(" ")[1];

    const { payload } = await jwtVerify(token, JWKS, {
      issuer: FRONTEND_URL,
      audience: FRONTEND_URL,
      requiredClaims: ["exp", "sub"],
    });

    if (!payload.sub) {
      return res.status(401).json({
        success: false,
        message: "Invalid token subject.",
      });
    }

    //  console.log( "JWT payload: ", payload);
    req.user = {
      ...payload,
      sub: payload.sub,
    };

    next();
  } catch (error) {
    console.error("JWT verification error:", error);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};
