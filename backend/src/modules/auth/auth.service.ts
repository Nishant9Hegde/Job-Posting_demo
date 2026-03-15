import { AppDataSource } from '../../config/database';
import { User } from '../users/user.entity';
import { hashPassword, comparePassword } from '../../common/utils/hash';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';

const userRepo = () => AppDataSource.getRepository(User);

export const register = async (name: string, email: string, password: string): Promise<User> => {
  const existing = await userRepo().findOneBy({ email });
  if (existing) throw new Error('Email already registered');

  const hashed = await hashPassword(password);
  const user = userRepo().create({ name, email, password: hashed });
  return userRepo().save(user);
};

export const login = async (email: string, password: string): Promise<string> => {
  const user = await userRepo().findOneBy({ email });
  if (!user) throw new Error('Invalid credentials');

  const valid = await comparePassword(password, user.password);
  if (!valid) throw new Error('Invalid credentials');

  const token = jwt.sign(
    { id: user.id, email: user.email },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn } as jwt.SignOptions,
  );

  return token;
};
