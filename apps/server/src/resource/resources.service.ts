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

  /**
   * Writes and reads back a secret through the OpenBao HTTP API (dev-mode KV v2 mounted at "secret/").
   */
  async testOpenBao(): Promise<unknown> {
    const address = process.env.OPENBAO_ADDR;
    const token = process.env.OPENBAO_TOKEN;

    if (!address) throw new Error('OPENBAO_ADDR is not set');
    if (!token) throw new Error('OPENBAO_TOKEN is not set');

    const url = `${address}/v1/secret/data/vermont-test`;
    const headers = { 'X-Vault-Token': token, 'Content-Type': 'application/json' };

    const writeResponse = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ data: { hello: 'world' } })
    });
    if (!writeResponse.ok) throw new Error(`OpenBao write failed: ${writeResponse.status}`);

    const readResponse = await fetch(url, { headers });
    if (!readResponse.ok) throw new Error(`OpenBao read failed: ${readResponse.status}`);

    const body = await readResponse.json();
    return body.data.data;
  }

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
