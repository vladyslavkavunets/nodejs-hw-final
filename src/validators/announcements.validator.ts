import { z } from 'zod';

export const createAnnouncementSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters long"),
  description: z.string().min(10, "Description must be at least 10 characters long"),
  price: z.number().positive("Price must be a positive number"),
  category: z.string().min(2, "Category is required")
});

export const updateAnnouncementSchema = createAnnouncementSchema.partial();