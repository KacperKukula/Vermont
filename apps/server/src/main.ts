import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import express from 'express';
import { AppModule } from './app.module.js';

const app = await NestFactory.create(AppModule, { bodyParser: false });
app.enableCors({ origin: true, credentials: true });
app.use(express.json({ limit: '32kb' }));
app.use(cookieParser());
app.enableShutdownHooks();
await app.listen(process.env.PORT ?? 3000, '0.0.0.0');