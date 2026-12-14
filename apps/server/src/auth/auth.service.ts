import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { User } from '@vermont/contracts';
import { newToken, tokenHash } from '../password.js';
import { prisma } from '../prisma.js';
import { SESSION_LIFETIME } from './session.constants.js';

@Injectable()
export class AuthService {
  async session(token: string | undefined): Promise<User> {
    if (!token) {
      throw new UnauthorizedException();
    }
    const session = await prisma.session.findFirst({
      where: { tokenHash: tokenHash(token), expiresAt: { gt: new Date() } },
      select: { user: { select: { id: true, email: true } } },
    });
    if (!session) {
      throw new UnauthorizedException();
    }
    return session.user;
  }

  async createSession(userId: string): Promise<string> {
    const token = newToken();
    await prisma.session.deleteMany({
      where: { expiresAt: { lte: new Date() } },
    });
    await prisma.session.create({
      data: {
        tokenHash: tokenHash(token),
        userId,
        expiresAt: new Date(Date.now() + SESSION_LIFETIME),
      },
    });
    return token;
  }

  async logout(token: string | undefined): Promise<void> {
    if (token) {
      await prisma.session.deleteMany({
        where: { tokenHash: tokenHash(token) },
      });
    }
  }
}
