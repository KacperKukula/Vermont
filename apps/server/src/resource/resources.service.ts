import { Injectable } from '@nestjs/common';
import { createReadStream, type ReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { parseByteRange, type ByteRange } from './byte-range.js';

export interface ResourceInfo {
  filename: string;
  mimeType: string;
  size: number;
}

export type ResourceStream =
  | { type: 'unsatisfiable'; size: number }
  | {
    type: 'stream';
    stream: ReadStream;
    info: ResourceInfo;
    range?: ByteRange;
    etag: string;
    lastModified: Date;
  };

const TEST_FILENAME = 'test.mp3';
const MP3_MIME_TYPE = 'audio/mpeg';

@Injectable()
export class ResourcesService {
  getExampleFilePath(): string {
    return fileURLToPath(new URL('../../assets/example.mp3', import.meta.url));
  }

  async getTestResourceInfo(): Promise<ResourceInfo> {
    const { size } = await stat(this.getExampleFilePath());
    return { filename: TEST_FILENAME, mimeType: MP3_MIME_TYPE, size };
  }

  /**
   * Opens the test resource, honoring a Range header unless an If-Range validator no longer matches.
   */
  async openTestResource(rangeHeader?: string, ifRangeHeader?: string): Promise<ResourceStream> {
    const filePath = this.getExampleFilePath();
    const { size, mtime } = await stat(filePath);
    const etag = `"${size.toString(16)}-${Math.floor(mtime.getTime()).toString(16)}"`;
    const info: ResourceInfo = { filename: TEST_FILENAME, mimeType: MP3_MIME_TYPE, size };

    const validatorMatches = !ifRangeHeader || ifRangeHeader === etag || this.isSameInstant(ifRangeHeader, mtime);
    const request = validatorMatches ? parseByteRange(rangeHeader, size) : { type: 'full' as const };

    if (request.type === 'unsatisfiable') return { type: 'unsatisfiable', size };
    if (request.type === 'partial') {
      return {
        type: 'stream',
        stream: createReadStream(filePath, request.range),
        info,
        range: request.range,
        etag,
        lastModified: mtime
      };
    }
    return { type: 'stream', stream: createReadStream(filePath), info, etag, lastModified: mtime };
  }

  private isSameInstant(httpDate: string, mtime: Date): boolean {
    // HTTP dates have a one-second resolution.
    return Math.floor(Date.parse(httpDate) / 1000) === Math.floor(mtime.getTime() / 1000);
  }
}
