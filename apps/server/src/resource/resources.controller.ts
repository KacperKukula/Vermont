import { Controller, Get, Headers, HttpException, HttpStatus, Res, StreamableFile } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import type { Response } from 'express';
import { ResourcesService, type ResourceInfo } from './resources.service.js';

// TODO: Consider that every endpoint has /api prefix
@Controller('api/resources')
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Get('test.mp3/info')
  getTestResourceInfo(): Promise<ResourceInfo> {
    return this.resourcesService.getTestResourceInfo();
  }

  /**
   * Streams the test MP3 with byte-range support so an <audio> element can buffer and seek.
   * Throttling is skipped because every seek legitimately opens a new range request.
   */
  @SkipThrottle()
  @Get('test.mp3')
  async streamTestResource(
    @Headers('range') rangeHeader: string | undefined,
    @Headers('if-range') ifRangeHeader: string | undefined,
    @Res({ passthrough: true }) response: Response
  ): Promise<StreamableFile> {

    // Testing openBao
    try {
      const opBaoMessage = await this.resourcesService.testOpenBao();
      console.log('OpenBao test succeeded:', opBaoMessage);
    }
    catch (error) {
      console.error('OpenBao test failed:', error);
    }
    

    const resource = await this.resourcesService.openTestResource(rangeHeader, ifRangeHeader);

    if (resource.type === 'unsatisfiable') {
      response.setHeader('Content-Range', `bytes */${resource.size}`);
      throw new HttpException('Requested range not satisfiable', HttpStatus.REQUESTED_RANGE_NOT_SATISFIABLE);
    }

    const { stream, info, range, etag, lastModified } = resource;
    const length = range ? range.end - range.start + 1 : info.size;

    // Browsers abort media requests while seeking; release the file descriptor when they do.
    response.on('close', () => stream.destroy());

    response.setHeader('Accept-Ranges', 'bytes');
    // Overrides the global no-store so the browser can keep and revalidate buffered media.
    response.setHeader('Cache-Control', 'private, no-cache');
    response.setHeader('ETag', etag);
    response.setHeader('Last-Modified', lastModified.toUTCString());

    if (range) {
      response.status(HttpStatus.PARTIAL_CONTENT);
      response.setHeader('Content-Range', `bytes ${range.start}-${range.end}/${info.size}`);
    }

    return new StreamableFile(stream, { type: info.mimeType, length });
  }
}
