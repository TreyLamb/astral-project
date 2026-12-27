import { describe, it, expect } from 'vitest';
import { suggest } from './eftIdk';

const rows = [['1', 'Salewa first aid kit', 'Salewa'], ['2', 'Salt', 'Salt'], ['3', 'Pack of salt', 'Salt'], ['4', 'Gas analyzer', 'GasAn']];

describe('idk name suggestions', () => {
  it('puts an exact name first, then ones that start with it, then ones that contain it', () => {
    expect(suggest(rows, 'salt').map((r) => r.id)).toEqual(['2', '3']);
    expect(suggest(rows, '  SALE ')[0]).toEqual({ id: '1', name: 'Salewa first aid kit' });
    expect(suggest(rows, 'gasan')).toEqual([{ id: '4', name: 'Gas analyzer' }]);
  });
  it('lists nothing for an empty box and stops at the limit', () => {
    expect(suggest(rows, '')).toEqual([]);
    expect(suggest(rows, 'a', 2)).toHaveLength(2);
  });
});
