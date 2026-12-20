import type { Request, Response, NextFunction } from "express";

export interface CustomerRequest extends Request {
  user?: {
    id: string;
    name: string;
    role: string;
  };
}

export const requireAuth = async (
  req: CustomerRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const response = await fetch(
      `${process.env.FRONTEND_URL}/api/auth/get-session`,
      {
        headers: {
          cookie: req.headers.cookie || "",
        },
        cache: "no-store",
      },
    );

    const session = await response.json();

    if (!response.ok || !session?.user) {
      res.status(401).json({
        success: false,
        message: "Please login first.",
      });
      return;
    }

    req.user = {
      id: session.user.id,
      name: session.user.name,
      role: session.user.role,
    };

    next();
  } catch {
    res.status(500).json({
      success: false,
      message: "Session verification failed.",
    });
  }
};

export const requireRole = (role: string) => {
  return (req: CustomerRequest, res: Response, next: NextFunction) => {
    if (req.user?.role !== role) {
      res.status(403).json({
        success: false,
        message: "Access denied.",
      });
      return;
    }

    next();
  };
};
