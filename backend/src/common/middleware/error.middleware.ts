import { Request, Response, NextFunction } from 'express';
import multer from 'multer';

type ClientError = Error & { statusCode?: number };

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorMiddleware = (err: ClientError, req: Request, res: Response, next: NextFunction): void => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({ message: 'CV file size must be 5 MB or less' });
      return;
    }

    res.status(400).json({ message: err.message });
    return;
  }

  if (err.statusCode && err.statusCode >= 400 && err.statusCode < 500) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }

  if (err.message === 'Only PDF, DOC, and DOCX files are allowed') {
    res.status(400).json({ message: err.message });
    return;
  }

  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
};
