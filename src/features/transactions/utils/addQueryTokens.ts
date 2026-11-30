import { isDateKey, parseTransactionQuery } from './parseTransactionQuery';

const dateKeyOf = (raw: string) => {
  const token = parseTransactionQuery(raw).tokens[0];
  return token?.valid && isDateKey(token.key) ? token.key : undefined;
};

/** Appends tokens; a new `start:` or `end:` replaces the one already there. */
export const addQueryTokens = (tokens: string[], added: string[]): string[] =>
  added.reduce((result, raw) => {
    const key = dateKeyOf(raw);
    const kept = key
      ? result.filter(token => dateKeyOf(token) !== key)
      : result;
    return [...kept, raw];
  }, tokens);
