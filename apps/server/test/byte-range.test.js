import { strict as assert } from 'node:assert';
import { parseByteRange } from '../src/resource/byte-range.ts';
Deno.test('byte ranges serve the full resource when the header is missing or unsupported', () => {
    assert.deepEqual(parseByteRange(undefined, 1000), { type: 'full' });
    assert.deepEqual(parseByteRange('items=0-9', 1000), { type: 'full' });
    assert.deepEqual(parseByteRange('bytes=0-9,20-29', 1000), { type: 'full' });
    assert.deepEqual(parseByteRange('bytes=-', 1000), { type: 'full' });
    assert.deepEqual(parseByteRange('bytes=9-0', 1000), { type: 'full' });
});
Deno.test('byte ranges resolve bounded, open-ended, and suffix requests', () => {
    assert.deepEqual(parseByteRange('bytes=0-99', 1000), { type: 'partial', range: { start: 0, end: 99 } });
    assert.deepEqual(parseByteRange('bytes=500-', 1000), { type: 'partial', range: { start: 500, end: 999 } });
    assert.deepEqual(parseByteRange('bytes=900-5000', 1000), { type: 'partial', range: { start: 900, end: 999 } });
    assert.deepEqual(parseByteRange('bytes=-100', 1000), { type: 'partial', range: { start: 900, end: 999 } });
    assert.deepEqual(parseByteRange('bytes=-5000', 1000), { type: 'partial', range: { start: 0, end: 999 } });
});
Deno.test('byte ranges reject requests outside the resource', () => {
    assert.deepEqual(parseByteRange('bytes=1000-', 1000), { type: 'unsatisfiable' });
    assert.deepEqual(parseByteRange('bytes=-0', 1000), { type: 'unsatisfiable' });
    assert.deepEqual(parseByteRange('bytes=0-0', 0), { type: 'unsatisfiable' });
});
//# sourceMappingURL=byte-range.test.js.map