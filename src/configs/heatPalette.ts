export type HeatPalette = {
  /** Index = heat level: 0 = no spend, 1..5 = quintiles. */
  heat: [string, string, string, string, string, string];
  /** Calendar future-day background. */
  cellFuture: string;
  textMuted: string;
};

const light: HeatPalette = {
  heat: ['#E8ECF1', '#F7C1BF', '#EC8D8D', '#DA5257', '#B8262D', '#7A161B'],
  cellFuture: '#F4F6F9',
  textMuted: '#5E7085',
};

const dark: HeatPalette = {
  heat: ['#243846', '#6A2E38', '#A23A42', '#D24E55', '#F27F83', '#FCC6C8'],
  cellFuture: '#1F313D',
  textMuted: '#B0BEC5',
};

/** Spend widgets only; deliberately not part of the MUI theme. */
export const getHeatPalette = (mode: 'light' | 'dark'): HeatPalette =>
  mode === 'light' ? light : dark;
