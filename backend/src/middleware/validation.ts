import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { HTTP_STATUS, ERROR_MESSAGES } from '../constants';

export const validate = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof Error) {
        const zodError = error as { errors?: Array<{ path?: string[]; message: string }> };
        if (zodError.errors) {
          const errors = zodError.errors.map((err) => ({
            field: err.path?.join('.') || 'unknown',
            message: err.message,
          }));
          res.status(HTTP_STATUS.BAD_REQUEST).json({
            success: false,
            message: ERROR_MESSAGES.VALIDATION_ERROR,
            errors,
          });
          return;
        }
      }
      res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: ERROR_MESSAGES.VALIDATION_ERROR,
      });
    }
  };
};