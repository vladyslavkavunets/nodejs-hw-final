import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../../prisma/client.js';

const JWT_SECRET = process.env.JWT_SECRET as string;

const generateTokens = (userId: number, username: string) => {
  const accessToken = jwt.sign({ sub: userId, username }, JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ sub: userId, username }, JWT_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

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

  const { accessToken, refreshToken } = generateTokens(user.id, user.username);
  await prisma.refreshToken.create({
    data: { token: refreshToken, userId: user.id }
  });

  const { password: _, ...userWithoutPassword } = user;

  res.status(201).json({ user: userWithoutPassword, accessToken, refreshToken });
};

export const login = async (req: Request, res: Response) => {
  const { username, password } = req.body;

  const user = await prisma.user.findUnique({ where: { username } });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const { accessToken, refreshToken } = generateTokens(user.id, user.username);

  await prisma.refreshToken.create({
    data: { token: refreshToken, userId: user.id }
  });

  const { password: _, ...userWithoutPassword } = user;
  res.json({ user: userWithoutPassword, accessToken, refreshToken });
};

export const refresh = async (req: Request, res: Response) => {
  const { refreshToken } = req.body;

  if (!refreshToken) return res.status(401).json({ message: "Refresh token is required" });

  try {
    const decoded = jwt.verify(refreshToken, JWT_SECRET) as unknown as { sub: number, username: string };
    
    const tokenInDb = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
    if (!tokenInDb) throw new Error("Token not in DB");

    await prisma.refreshToken.delete({ where: { id: tokenInDb.id } });
    const tokens = generateTokens(decoded.sub, decoded.username);
    await prisma.refreshToken.create({
      data: { token: tokens.refreshToken, userId: decoded.sub }
    });

    res.json(tokens);
  } catch (error) {
    res.status(401).json({ message: "Invalid refresh token" });
  }
};

export const logout = async (req: Request, res: Response) => {
  const userId = req.user!.sub;

  await prisma.refreshToken.deleteMany({ where: { userId } });
  
  res.status(204).end();
};

export const getMe = async (req: Request, res: Response) => {
  const userId = req.user!.sub;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  
  if (!user) return res.status(404).json({ message: "User not found" });

  const { password: _, ...userWithoutPassword } = user;
  res.json(userWithoutPassword);
};