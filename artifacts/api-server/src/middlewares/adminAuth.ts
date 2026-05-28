import type { Request, Response, NextFunction } from "express";

export function adminAuth(req: Request, res: Response, next: NextFunction) {
  const adminPassword = process.env["ADMIN_PASSWORD"] ?? "sushitime";
  const provided = req.headers["x-admin-password"];
  if (!provided || provided !== adminPassword) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}
