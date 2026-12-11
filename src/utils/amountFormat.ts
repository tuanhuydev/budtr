/**
 * Formats a numeric string by removing leading zeros and adding commas as thousand separators.
 *
 * @param val - The input string representing a number.
 * @returns The formatted string with commas as thousand separators, or an empty string if the input is falsy.
 *
 * @example
 * formatAmount("0123456"); // "123,456"
 * formatAmount("1000000"); // "1,000,000"
 */
export function formatAmount(val: string) {
  if (!val) return '';
  // Remove leading 0
  const num = val.replace(/^0+(?!$)/, '');
  // for each 3 number digit follwing with number then replace it with comma,
  return num.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Only allow numbers
export function sanitize(val: string) {
  return val.replace(/[^0-9]/g, '');
}
