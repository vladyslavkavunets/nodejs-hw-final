import { OpenAPIRegistry, OpenApiGeneratorV3, extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';

extendZodWithOpenApi(z);

export const registry = new OpenAPIRegistry();

registry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
});

registry.registerPath({
  method: 'post',
  path: '/auth/register',
  summary: 'Реєстрація нового користувача',
  request: { body: { content: { 'application/json': { schema: z.object({ username: z.string(), email: z.string().email(), password: z.string(), name: z.string() }) } } } },
  responses: { 201: { description: 'Created' }, 409: { description: 'Conflict' } },
});

registry.registerPath({
  method: 'post',
  path: '/auth/login',
  summary: 'Вхід користувача',
  request: { body: { content: { 'application/json': { schema: z.object({ username: z.string(), password: z.string() }) } } } },
  responses: { 200: { description: 'OK' }, 401: { description: 'Unauthorized' } },
});

registry.registerPath({
  method: 'post',
  path: '/auth/refresh',
  summary: 'Оновлення токенів',
  request: { body: { content: { 'application/json': { schema: z.object({ refreshToken: z.string() }) } } } },
  responses: { 200: { description: 'OK' }, 401: { description: 'Unauthorized' } },
});

registry.registerPath({
  method: 'post',
  path: '/auth/logout',
  summary: 'Вихід користувача',
  security: [{ bearerAuth: [] }],
  responses: { 204: { description: 'No Content' } },
});

registry.registerPath({
  method: 'get',
  path: '/auth/me',
  summary: 'Профіль поточного користувача',
  security: [{ bearerAuth: [] }],
  responses: { 200: { description: 'OK' } },
});

registry.registerPath({
  method: 'get',
  path: '/announcements',
  summary: 'Список оголошень',
  request: { query: z.object({ search: z.string().optional(), sort: z.enum(['newest', 'oldest']).optional(), page: z.string().optional() }) },
  responses: { 200: { description: 'OK' } },
});

registry.registerPath({
  method: 'get',
  path: '/announcements/{id}',
  summary: 'Отримання одного оголошення',
  request: { params: z.object({ id: z.string() }) },
  responses: { 200: { description: 'OK' }, 404: { description: 'Not Found' } },
});

registry.registerPath({
  method: 'post',
  path: '/announcements',
  summary: 'Створення оголошення',
  security: [{ bearerAuth: [] }],
  request: {
    body: {
      content: {
        'multipart/form-data': {
          schema: z.object({
            title: z.string(),
            description: z.string(),
            price: z.string(),
            category: z.string(),
            image: z.string().openapi({ format: 'binary' }).optional()
          })
        }
      }
    }
  },
  responses: { 201: { description: 'Created' }, 400: { description: 'Bad Request' } },
});

registry.registerPath({
  method: 'patch',
  path: '/announcements/{id}',
  summary: 'Оновлення оголошення',
  security: [{ bearerAuth: [] }],
  request: {
    params: z.object({ id: z.string() }),
    body: {
      content: {
        'multipart/form-data': {
          schema: z.object({
            title: z.string().optional(),
            description: z.string().optional(),
            price: z.string().optional(),
            category: z.string().optional(),
            image: z.string().openapi({ format: 'binary' }).optional()
          })
        }
      }
    }
  },
  responses: { 200: { description: 'OK' }, 403: { description: 'Forbidden' }, 404: { description: 'Not found' } },
});

registry.registerPath({
  method: 'delete',
  path: '/announcements/{id}',
  summary: 'Видалення оголошення',
  security: [{ bearerAuth: [] }],
  request: { params: z.object({ id: z.string() }) },
  responses: { 204: { description: 'No Content' }, 403: { description: 'Forbidden' } },
});

export const getOpenApiDocument = () => {
  const generator = new OpenApiGeneratorV3(registry.definitions);
  return generator.generateDocument({
    openapi: '3.0.0',
    info: { title: 'Announcements API', version: '1.0.0', description: 'API для дошки оголошень' },
    servers: [{ url: 'http://localhost:3000' }],
  });
};