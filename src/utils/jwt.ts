import jwt, { Secret, SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { JwtPayload } from '../types';

export const generateToken = (userId: string): string => {
  const options: any = {
    expiresIn: env.jwtExpiresIn,
  };
  return jwt.sign({ userId }, env.jwtSecret as Secret, options);
};

export const verifyToken = (token: string): JwtPayload => {
  try {
    return jwt.verify(token, env.jwtSecret as Secret) as JwtPayload;
  } catch (error) {
    throw new Error('Token inválido ou expirado');
  }
};
