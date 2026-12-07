import {
  darken,
  getContrastRatio,
  lighten,
  useTheme,
} from '@mui/material/styles';
import { useCallback } from 'react';

import { CATEGORY_COLORS } from '@/configs/constants';

/**
 * WCAG non-text contrast is 3:1; aim a little higher so a mark still reads
 * on a hovered or selected row, which is a shade off the paper.
 */
const MIN_CONTRAST = 3.5;

/**
 * Moves `color` away from `bg` in steps (lighter on dark paper, darker on
 * light paper) until it reaches the target contrast.
 */
export const readableOn = (
  color: string,
  bg: string,
  dark: boolean
): string => {
  let out = color;
  for (let i = 0; i < 8 && getContrastRatio(out, bg) < MIN_CONTRAST; i++) {
    out = dark ? lighten(out, 0.15) : darken(out, 0.12);
  }
  return out;
};

/**
 * A category's colour for the current mode, at 3.5:1 or more against paper.
 * The palette mixes pale tones (utilities amber, investment green) that fade
 * on white with deep ones (grocery green, beverage brown) that vanish on dark.
 */
export const useCategoryColor = () => {
  const theme = useTheme();
  const dark = theme.palette.mode === 'dark';
  const paper = theme.palette.background.paper;
  return useCallback(
    (category?: string) => {
      const base =
        CATEGORY_COLORS[category ?? 'OTHER'] ?? CATEGORY_COLORS.OTHER;
      return readableOn(base, paper, dark);
    },
    [dark, paper]
  );
};
