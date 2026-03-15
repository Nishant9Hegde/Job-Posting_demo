import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import * as authService from './auth.service';

export const registerHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  try {
    const { name, email, password } = req.body as { name: string; email: string; password: string };
    const user = await authService.register(name, email, password);
    res.status(201).json({ id: user.id, name: user.name, email: user.email });
  } catch (err) {
    if (err instanceof Error && err.message === 'Email already registered') {
      res.status(409).json({ message: err.message });
      return;
    }
    next(err);
  }
};

export const loginHandler = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  try {
    const { email, password } = req.body as { email: string; password: string };
    const token = await authService.login(email, password);
    res.json({ token });
  } catch (err) {
    if (err instanceof Error && err.message === 'Invalid credentials') {
      res.status(401).json({ message: err.message });
      return;
    }
    next(err);
  }
};
