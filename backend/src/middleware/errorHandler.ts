import { Request, Response, NextFunction } from "express";

export function errorHandler(
  err: Error & { status?: number; errors?: unknown },
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  const status = err.status || 500;
  console.error(err);
  const body: { message: string; errors?: unknown } = {
    message: err.message || "Internal server error",
  };
  if (err.errors) body.errors = err.errors;
  res.status(status).json(body);
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}
