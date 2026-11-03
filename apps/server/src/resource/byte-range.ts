export interface ByteRange {
  start: number;
  end: number;
}

export type RangeRequest =
  | { type: 'full' }
  | { type: 'partial'; range: ByteRange }
  | { type: 'unsatisfiable' };

const SINGLE_RANGE = /^bytes=(\d*)-(\d*)$/;

/**
 * Resolves an HTTP Range header (RFC 9110, section 14) against a resource size.
 * Missing, malformed, and multi-range headers are ignored so the full resource is served.
 */
export function parseByteRange(header: string | undefined, size: number): RangeRequest {
  const match = header ? SINGLE_RANGE.exec(header.trim()) : null;
  if (!match) return { type: 'full' };

  const [, first, last] = match;
  if (!first && !last) return { type: 'full' };

  if (!first) {
    const suffixLength = Number(last);
    if (suffixLength === 0 || size === 0) return { type: 'unsatisfiable' };
    return { type: 'partial', range: { start: Math.max(0, size - suffixLength), end: size - 1 } };
  }

  const start = Number(first);
  const end = last ? Math.min(Number(last), size - 1) : size - 1;
  if (start >= size) return { type: 'unsatisfiable' };
  if (end < start) return { type: 'full' };

  return { type: 'partial', range: { start, end } };
}
