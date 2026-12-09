export type DailySpendDay = { date: string; amount: number; count: number }; // date = 'YYYY-MM-DD' (local)
export type DailySpendResponse = {
  from: string;
  to: string;
  tz: string;
  total: number;
  days: DailySpendDay[];
};
