import type { Request, Response } from 'express';
import prisma from '../../prisma/client.js';
import logger from '../logger.js';
import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const create = async (req: Request, res: Response) => {
  const { title, description, price, category } = req.body;
  const userId = req.user!.sub;
  let imageUrl = null;

  if (req.file) {
    try {
      const result = await cloudinary.uploader.upload(req.file.path, { folder: 'announcements' });
      imageUrl = result.secure_url;
      logger.info({ userId, imageUrl }, 'Photo uploaded successfully');
    } catch (error) {
      logger.error('Failed to upload image to Cloudinary');
    } finally {
      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    }
  }

  const announcement = await prisma.announcement.create({
    data: { title, description, price: Number(price), category, imageUrl, userId }
  });

  logger.info({ userId, announcementId: announcement.id }, 'Announcement created');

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

  res.json({ data, pagination: { total, page, totalPages, perPage } });
};

export const getById = async (req: Request, res: Response) => {
  const { id } = req.params;
  const announcement = await prisma.announcement.findUnique({
    where: { id: Number(id) },
    include: { user: { select: { id: true, username: true, email: true, name: true } } }
  });

  if (!announcement) return res.status(404).json({ message: "Announcement not found" });
  res.json(announcement);
};

export const update = async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.user!.sub;
  const data = { ...req.body };

  if (data.price) data.price = Number(data.price);

  const announcement = await prisma.announcement.findUnique({ where: { id: Number(id) } });

  if (!announcement) return res.status(404).json({ message: "Announcement not found" });
  if (announcement.userId !== userId) return res.status(403).json({ message: "Access denied" });

  if (req.file) {
    try {
      const result = await cloudinary.uploader.upload(req.file.path, { folder: 'announcements' });
      data.imageUrl = result.secure_url;
      logger.info({ userId, imageUrl: data.imageUrl }, 'Photo updated successfully');
    } catch (error) {
      logger.error('Failed to upload image to Cloudinary');
    } finally {
      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    }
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

  const announcement = await prisma.announcement.findUnique({ where: { id: Number(id) } });

  if (!announcement) return res.status(404).json({ message: "Announcement not found" });
  if (announcement.userId !== userId) return res.status(403).json({ message: "Access denied" });

  await prisma.announcement.delete({ where: { id: Number(id) } });
  res.status(204).end();
};