import SearchIcon from '@mui/icons-material/Search';
import {
  Autocomplete,
  Chip,
  InputAdornment,
  TextField,
  Tooltip,
} from '@mui/material';
import { useMemo, useState } from 'react';

import { TOUCH } from '@/configs/theme';
import { useBudtrTranslation } from '@/hooks/useI18n';

import { addQueryTokens } from '../utils/addQueryTokens';
import { getQuerySuggestions } from '../utils/getQuerySuggestions';
import {
  hasUnclosedQuote,
  parseTransactionQuery,
  tokenizeQuery,
} from '../utils/parseTransactionQuery';

interface TransactionQueryInputProps {
  /** Chips shown when the box mounts. */
  defaultTokens?: string[];
  /** Called with the effective query string whenever chips or live text change. */
  onQueryChange: (query: string) => void;
}

/**
 * Plain text applies live while typing; a facet still being typed
 * (`category:fo`) is held back until it is committed as a chip.
 */
const buildQuery = (tokens: string[], inputValue: string): string => {
  const pending = inputValue.trim();
  const live =
    pending && !pending.includes(':') && !hasUnclosedQuote(pending)
      ? pending
      : '';
  return [...tokens, live].filter(Boolean).join(' ');
};

/**
 * Single search box for the compact `key:value` filter syntax. Committed
 * tokens render as removable chips; the parsing itself lives in
 * `utils/parseTransactionQuery`.
 */
export const TransactionQueryInput = ({
  defaultTokens = [],
  onQueryChange,
}: TransactionQueryInputProps) => {
  const { t } = useBudtrTranslation();
  const [tokens, setTokens] = useState<string[]>(defaultTokens);
  const [inputValue, setInputValue] = useState('');

  const options = useMemo(() => getQuerySuggestions(inputValue), [inputValue]);

  // Notify the parent from the event handlers that change the query, not from
  // an effect (react.dev: You Might Not Need an Effect).
  const update = (nextTokens: string[], nextInput: string) => {
    setTokens(nextTokens);
    setInputValue(nextInput);
    onQueryChange(buildQuery(nextTokens, nextInput));
  };

  const handleInputChange = (
    _event: React.SyntheticEvent,
    next: string,
    reason: string
  ) => {
    if (reason !== 'input') {
      update(tokens, next);
      return;
    }
    const parts = tokenizeQuery(next);
    if (!parts.length) {
      update(tokens, '');
      return;
    }
    // A trailing space (outside quotes) completes the last token; pasted
    // multi-token text commits everything except the token being typed.
    const lastIsOpen = !/\s$/.test(next) || hasUnclosedQuote(next);
    const complete = lastIsOpen ? parts.slice(0, -1) : parts;
    update(
      complete.length ? addQueryTokens(tokens, complete) : tokens,
      lastIsOpen ? parts[parts.length - 1] : ''
    );
  };

  const handleChange = (
    _event: React.SyntheticEvent,
    next: string[],
    reason: string
  ) => {
    if (next.length <= tokens.length) {
      update(next, inputValue);
      return;
    }
    const added = next.slice(tokens.length).flatMap(tokenizeQuery);
    // Picking a facet key (`category:`) continues typing instead of
    // committing an empty filter.
    if (
      reason === 'selectOption' &&
      added.length === 1 &&
      added[0].endsWith(':')
    ) {
      update(tokens, added[0]);
      return;
    }
    update(addQueryTokens(tokens, added), '');
  };

  return (
    <Autocomplete
      multiple
      freeSolo
      size='small'
      options={options}
      value={tokens}
      inputValue={inputValue}
      onInputChange={handleInputChange}
      onChange={handleChange}
      filterOptions={options => options}
      sx={rootSx}
      clearText={t('transactions.searchClear')}
      renderValue={(value, getItemProps) =>
        value.map((raw, index) => {
          const { key, ...itemProps } = getItemProps({ index });
          const token = parseTransactionQuery(raw).tokens[0];
          const isInvalid = !!token && !token.valid;
          const chip = (
            <Chip
              key={key}
              {...itemProps}
              size='small'
              label={raw}
              color={chipColor(token?.kind, token?.negated, isInvalid)}
              variant={token?.kind === 'facet' ? 'filled' : 'outlined'}
            />
          );
          return isInvalid ? (
            <Tooltip key={key} title={t('transactions.searchInvalidFilter')}>
              {chip}
            </Tooltip>
          ) : (
            chip
          );
        })
      }
      renderInput={params => (
        <TextField
          {...params}
          label={t('transactions.searchLabel')}
          placeholder={
            tokens.length ? undefined : t('transactions.searchPlaceholder')
          }
          slotProps={{
            input: {
              ...params.InputProps,
              startAdornment: (
                <>
                  <InputAdornment position='start'>
                    <SearchIcon fontSize='small' color='action' />
                  </InputAdornment>
                  {params.InputProps.startAdornment}
                </>
              ),
            },
          }}
        />
      )}
    />
  );
};

const chipColor = (
  kind: 'facet' | 'text' | undefined,
  negated: boolean | undefined,
  invalid: boolean
) => {
  if (invalid) return 'warning';
  if (kind === 'facet') return negated ? 'error' : 'primary';
  return 'default';
};

// One row of chips keeps the field at the height of the button beside it:
// 40px, or 48px on touch layouts.
const rootSx = {
  flex: 1,
  minWidth: 0,
  '& .MuiOutlinedInput-root': { backgroundColor: 'background.paper' },
  '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall': {
    py: '4px',
    [TOUCH]: { py: '6px' },
  },
  '& .MuiAutocomplete-tag.MuiChip-root': {
    my: '2px',
    height: 28,
    [TOUCH]: { height: 32 },
  },
};
