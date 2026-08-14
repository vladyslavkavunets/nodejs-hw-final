import { describe, it, expect } from 'vitest';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

describe('Auth Utilities', () => {
  it('should hash a password correctly', async () => {
    const password = 'mySecretPassword123';
    const hash = await bcrypt.hash(password, 10);
    expect(hash).not.toBe(password);
    
    const isValid = await bcrypt.compare(password, hash);
    expect(isValid).toBe(true);
  });

  it('should fail to compare wrong password', async () => {
    const password = 'password';
    const hash = await bcrypt.hash(password, 10);
    const isValid = await bcrypt.compare('wrongpassword', hash);
    expect(isValid).toBe(false);
  });

  it('should generate a valid JWT token', () => {
    const secret = 'test-secret';
    const payload = { sub: 1 };
    const token = jwt.sign(payload, secret);
    
    const decoded = jwt.verify(token, secret) as unknown as { sub: number };
    expect(decoded.sub).toBe(1);
  });
})