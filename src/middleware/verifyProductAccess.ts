import type { Request, Response, NextFunction } from "express";

export const verifyProductAccess = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const role = req.user?.role;

  if (!role || !["admin", "customer", "manager"].includes(role)) {
    return res.status(403).json({
      success: false,
      message: "Access denied.",
    });
  }

  next();
};
