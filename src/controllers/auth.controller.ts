import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../../prisma/client.js';
import logger from '../logger.js';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export const register = async (req: Request, res: Response) => {
  const { username, email, password, name } = req.body;
  const existingUser = await prisma.user.findFirst({
    where: { OR: [{ username }, { email }] }
  });

  if (existingUser) {
    return res.status(409).json({ message: "Username or email already taken" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { username, email, password: hashedPassword, name }
  });

  const accessToken = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: '7d' });

  await prisma.refreshToken.create({
    data: { token: refreshToken, userId: user.id }
  });

  const { password: _, ...userWithoutPassword } = user;

  logger.info({ userId: user.id, username: user.username }, 'New user registered');

  res.status(201).json({ user: userWithoutPassword, accessToken, refreshToken });
};

export const login = async (req: Request, res: Response) => {
  const { username, password } = req.body;
  const user = await prisma.user.findUnique({ where: { username } });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const accessToken = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: '7d' });

  await prisma.refreshToken.deleteMany({ where: { userId: user.id } });
  await prisma.refreshToken.create({ data: { token: refreshToken, userId: user.id } });

  const { password: _, ...userWithoutPassword } = user;

  logger.info({ userId: user.id, username: user.username }, 'User logged in');

  res.json({ user: userWithoutPassword, accessToken, refreshToken });
};

export const refresh = async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(401).json({ message: "Invalid or expired token" });

  try {
    const decoded = jwt.verify(refreshToken, JWT_SECRET) as unknown as { sub: number };
    const savedToken = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });

    if (!savedToken) return res.status(401).json({ message: "Invalid or expired token" });

    const newAccessToken = jwt.sign({ sub: decoded.sub }, JWT_SECRET, { expiresIn: '15m' });
    const newRefreshToken = jwt.sign({ sub: decoded.sub }, JWT_SECRET, { expiresIn: '7d' });

    await prisma.refreshToken.delete({ where: { token: refreshToken } });
    await prisma.refreshToken.create({ data: { token: newRefreshToken, userId: decoded.sub } });

    res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
  } catch (error) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const logout = async (req: Request, res: Response) => {
  await prisma.refreshToken.deleteMany({ where: { userId: req.user!.sub } });
  res.status(204).end();
};

export const me = async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.sub } });
  if (!user) return res.status(404).json({ message: "User not found" });
  const { password, ...userWithoutPassword } = user;
  res.json(userWithoutPassword);
};