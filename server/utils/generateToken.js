import jwt from 'jsonwebtoken';

export const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || 'abeni-delivery-secret-key-2025-change-in-production';
  return jwt.sign({ id }, secret, {
    expiresIn: '30d',
  });
};

