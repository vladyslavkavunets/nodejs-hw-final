# Announcements API (Production-Ready)

Бекенд для дошки оголошень, написаний на TypeScript з використанням Express та Prisma. 
Включає в себе безпеку, логування, автоматичні тести та інтеграцію з хмарним сховищем.

## 🚀 Реалізовані фічі (Оновлення)
* **Безпека:** налаштовано CORS, Helmet (захисні HTTP-заголовки) та Rate Limiter (захист маршрутів авторизації від брутфорсу).
* **Логування:** налаштовано професійні кольорові логи за допомогою `pino` та `pino-http`.
* **Завантаження файлів:** реалізовано підтримку `multipart/form-data` через `multer` з автоматичним вивантаженням фотографій у хмарне сховище **Cloudinary**.
* **Тестування:** написано та налаштовано автоматичні тести для утиліт авторизації за допомогою **Vitest**.
* **Документація:** Swagger UI налаштовано для підтримки завантаження файлів (`format: binary`).

## 🛠 Встановлення та запуск

**1. Встановіть залежності:**
```bash
npm install
```

**2. Створіть файл `.env` у корені проєкту та додайте свої ключі:**
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your_secret_key"
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"
ALLOWED_ORIGINS="http://localhost:5173,http://localhost:3000"
```

**3. Запустіть міграції бази даних:**
```bash
npx prisma migrate dev
```

**4. Запустіть сервер у режимі розробки:**
```bash
npm run dev
```

## 🧪 Запуск тестів

Щоб перевірити роботу тестів (Vitest), виконайте команду:
```bash
npm test
```

## 📖 Документація API

Після запуску сервера інтерактивна документація Swagger доступна за адресою: 
[http://localhost:3000/api-docs](http://localhost:3000/api-docs)
