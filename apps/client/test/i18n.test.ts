import { describe, expect, it } from 'vitest';
import de from '../src/i18n/de.json';
import en from '../src/i18n/en.json';

function keys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? keys(v as object, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

describe('translations', () => {
  it('German and English have exactly the same keys', () => {
    expect(keys(de).sort()).toEqual(keys(en).sort());
  });

  it('no translation is empty', () => {
    const values = (o: object): unknown[] =>
      Object.values(o).flatMap((v) => (v && typeof v === 'object' ? values(v as object) : [v]));
    for (const v of [...values(de), ...values(en)]) expect(v).not.toBe('');
  });
});
