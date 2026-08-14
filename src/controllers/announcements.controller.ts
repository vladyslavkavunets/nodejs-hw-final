import type { Request, Response } from 'express';
import prisma from '../../prisma/client.js';

export const create = async (req: Request, res: Response) => {
  const { title, description, price, category } = req.body;
  const userId = req.user!.sub;

  const announcement = await prisma.announcement.create({
    data: { title, description, price, category, userId }
  });

  res.status(201).json(announcement);
};

export const getAll = async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1;
  const search = (req.query.search as string) || '';
  const sort = (req.query.sort as string) || 'newest';
  const perPage = 10;

  const where = search ? { title: { contains: search } } : {};
  const orderBy = { createdAt: sort === 'oldest' ? 'asc' as const : 'desc' as const };

  const total = await prisma.announcement.count({ where });
  const totalPages = Math.ceil(total / perPage);

  const data = await prisma.announcement.findMany({
    where,
    orderBy,
    skip: (page - 1) * perPage,
    take: perPage,
    include: { user: { select: { id: true, username: true, email: true, name: true } } }
  });

  res.json({
    data,
    pagination: {
      total,
      page,
      totalPages,
      perPage
    }
  });
};

export const getById = async (req: Request, res: Response) => {
  const { id } = req.params;
  
  const announcement = await prisma.announcement.findUnique({
    where: { id: Number(id) },
    include: { user: { select: { id: true, username: true, email: true, name: true } } }
  });

  if (!announcement) {
    return res.status(404).json({ message: "Announcement not found" });
  }

  res.json(announcement);
};

export const update = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.user!.sub;
  const data = req.body;

  const announcement = await prisma.announcement.findUnique({
    where: { id: Number(id) }
  });

  if (!announcement) {
    return res.status(404).json({ message: "Announcement not found" });
  }

  if (announcement.userId !== userId) {
    return res.status(403).json({ message: "Access denied" });
  }

  const updatedAnnouncement = await prisma.announcement.update({
    where: { id: Number(id) },
    data
  });

  res.json(updatedAnnouncement);
};

export const remove = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.user!.sub;

  const announcement = await prisma.announcement.findUnique({
    where: { id: Number(id) }
  });

  if (!announcement) {
    return res.status(404).json({ message: "Announcement not found" });
  }

  if (announcement.userId !== userId) {
    return res.status(403).json({ message: "Access denied" });
  }

  await prisma.announcement.delete({
    where: { id: Number(id) }
  });

  res.status(204).end();
};