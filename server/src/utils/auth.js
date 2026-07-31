// JWT helpers for signing and verifying backend-issued sessions.
import jwt from 'jsonwebtoken';

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error('Missing JWT_SECRET');
}

// Creates a short-lived token containing only the user identity needed by the API.
export function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role
    },
    jwtSecret,
    { expiresIn: '8h' }
  );
}

// Validates an incoming JWT and returns its decoded payload.
export function verifyToken(token) {
  return jwt.verify(token, jwtSecret);
}
