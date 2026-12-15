import { readFileSync } from 'node:fs';
import { describe, it, expect } from '@jest/globals';
import app from '../../app.js';

const spec = JSON.parse(readFileSync(new URL('../../../docs/api/openapi-w2.json', import.meta.url), 'utf8'));
const contract = readFileSync(new URL('../../../docs/api/contract-w2.md', import.meta.url), 'utf8');
const frozen = [...contract.matchAll(/^\| (\d+) \| `(GET|POST|PATCH|DELETE) ([^`]+)` \|/gm)]
  .map((m) => m[2] + ' ' + m[3].replace(':id', '{id}'));

function routes(stack, prefix = '') {
  return stack.flatMap(layer => {
    if (layer.route) return Object.keys(layer.route.methods).filter(m => layer.route.methods[m])
      .map(m => m.toUpperCase() + ' ' + (prefix + layer.route.path).replace(/\/$/, '').replace(/:([^/]+)/g, '{$1}'));
    if (layer.name !== 'router' || !layer.handle?.stack) return [];
    const path = layer.regexp.toString().replace('/^', '').replace('\\/?(?=\\/|$)/i', '').replace(/\\\//g, '/');
    return routes(layer.handle.stack, prefix + path);
  });
}
describe('Q4 OpenAPI frozen-contract parity', () => {
  it('documents exactly 41 frozen operations and each is mounted', () => {
    const documented = Object.entries(spec.paths).flatMap(([path, methods]) => Object.keys(methods).map(m => m.toUpperCase() + ' ' + path));
    expect(frozen).toHaveLength(41);
    expect(documented.sort()).toEqual(frozen.sort());
    const mounted = routes(app._router.stack);
    for (const route of documented) expect(mounted).toContain(route);
  });
  it('uses resolvable references and unique operation IDs', () => {
    const ids = Object.values(spec.paths).flatMap(Object.values).map(op => op.operationId);
    expect(new Set(ids).size).toBe(41);
    for (const match of JSON.stringify(spec).matchAll(/"\$ref":"#\/components\/schemas\/([^"]+)"/g)) {
      expect(spec.components.schemas[match[1]]).toBeDefined();
    }
  });
  it('retains public catalog reads and protected writes; 204 has no body', () => {
    expect(spec.paths['/api/books'].get.security).toEqual([]);
    expect(spec.paths['/api/books'].post.security).toEqual([{ bearerAuth: [] }]);
    expect(spec.paths['/api/copies/{id}'].delete.responses['204'].content).toBeUndefined();
  });
});
