import { Injectable } from '@nestjs/common';
import { prisma } from './prisma.js';

@Injectable()
export class AppService {
  getInfo() {
    return { name: 'Fala MP3 API', version: '0.1.0' };
  }

  async getHealth() {
    await prisma.$queryRaw`SELECT 1`;
    return { status: 'ok' };
  }
}
