import { getContrastRatio } from '@mui/material/styles';
import { describe, expect, it } from 'vitest';

import { readableOn } from './useCategoryColor';

describe('readableOn', () => {
  it('lightens a deep colour on dark paper', () => {
    const out = readableOn('#2F6B45', '#172733', true);
    expect(getContrastRatio(out, '#172733')).toBeGreaterThanOrEqual(3.5);
  });

  it('darkens a pale colour on white paper', () => {
    const out = readableOn('#D9A441', '#FFFFFF', false);
    expect(getContrastRatio(out, '#FFFFFF')).toBeGreaterThanOrEqual(3.5);
  });

  it('leaves a colour that already reads unchanged', () => {
    expect(readableOn('#3B82A0', '#FFFFFF', false)).toBe('#3B82A0');
  });
});
