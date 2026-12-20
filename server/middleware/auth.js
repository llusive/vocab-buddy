import jwt from 'jsonwebtoken';

export const authenticate = (req, res, next) => {
  // JWT stays HTTP-only in a cookie so browser JavaScript cannot read it.
  const token = req.cookies.authToken;

  if (!token) {
    return res.status(401).send({ error: 'Authentication required' });
  }

  try {
    // The verified user ID is the ownership source for protected routes.
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch {
    return res.status(401).send({ error: 'Invalid or expired token' });
  }
};