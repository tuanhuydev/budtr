import ChevronDownIcon from '@mui/icons-material/ExpandMore';
import MoreIcon from '@mui/icons-material/MoreHoriz';
import {
  Box,
  Drawer,
  IconButton,
  Popover,
  Skeleton,
  SxProps,
  useMediaQuery,
} from '@mui/material';
import { ReactNode, useState } from 'react';

import { tabularNums } from '@/configs/theme';
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import { useBudtrTranslation } from '@/hooks/useI18n';
import { PeriodSummary } from '@/hooks/usePeriodSummary';
import { formatMoney } from '@/shared/lib/money';
import { visuallyHidden } from '@/utils/visuallyHidden';

import { DisplayCurrencySelect } from './DisplayCurrencySelect';
import { PeriodMenu } from './PeriodMenu';
import { PeriodPills, PeriodPillsProps } from './PeriodPills';

interface HeaderStatsProps extends PeriodPillsProps {
  summary: PeriodSummary | null;
  loading: boolean;
  savingsRate?: number;
  savingsLoading: boolean;
}

const DASH = '—';

// Tiers follow the width of the strip itself (the shell slot), not the window.
const MEDIUM = '@container (min-width: 280px)';
const WIDE = '@container (min-width: 640px)';

const Muted = ({ children }: { children: ReactNode }) => (
  <Box component='span' sx={MutedSx}>
    {children}
  </Box>
);

const Value = ({
  loading,
  error,
  children,
}: {
  loading: boolean;
  error?: boolean;
  children: ReactNode;
}) =>
  loading ? (
    <Skeleton variant='text' width={48} />
  ) : (
    <Box
      component='span'
      sx={{ ...ValueSx, color: error ? 'error.main' : 'text.primary' }}
    >
      {children}
    </Box>
  );

const Stack = ({ lines }: { lines: string[] }) => (
  <>
    {lines.map(line => (
      <Box key={line} component='span' sx={{ display: 'block' }}>
        {line}
      </Box>
    ))}
  </>
);

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <Box sx={RowSx}>
    <Muted>{label}</Muted>
    <Box sx={RowValueSx}>{children}</Box>
  </Box>
);

export const HeaderStats = ({
  summary,
  loading,
  savingsRate,
  savingsLoading,
  ...periodProps
}: HeaderStatsProps) => {
  const { t } = useBudtrTranslation();
  const [displayCurrency] = useDisplayCurrency();
  const phone = useMediaQuery('(max-width: 599.95px)');
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  const close = () => setAnchor(null);

  // One entry per currency: amounts in different currencies are never added.
  const entries = summary?.byCurrency ?? [];
  const multi = entries.length > 1;
  const tag = (code: string, text: string) =>
    multi ? `${code} ${text}` : text;
  const spentLines = entries.length
    ? entries.map(c => formatMoney(c.spent, c.currency))
    : [formatMoney(0, displayCurrency)];
  const fixedLines = entries.map(c =>
    tag(c.currency, `${c.fixedShare}% / ${100 - c.fixedShare}%`)
  );
  const fixedShortLines = entries.map(c => tag(c.currency, `${c.fixedShare}%`));
  const topLines = entries.map(c =>
    tag(c.currency, t(`categories.${c.topCategory.category}`))
  );
  const topShareLines = entries.map(c => `${c.topCategory.share.toFixed(1)}%`);
  const rateNegative = savingsRate !== undefined && savingsRate < 0;

  const spent = summary ? spentLines.join(' · ') : DASH;
  const rate = savingsRate !== undefined ? `${savingsRate.toFixed(1)}%` : DASH;
  const dashIfEmpty = (lines: string[], sep = ' · ') =>
    lines.length ? lines.join(sep) : DASH;

  const details = (
    <Box sx={PanelSx}>
      <PeriodPills {...periodProps} />
      <Row label={t('overview.spent')}>
        <Value loading={loading}>
          <Stack lines={summary ? spentLines : [DASH]} />
        </Value>
      </Row>
      <Row label={t('overview.fixedVariable')}>
        <Value loading={loading}>
          <Stack lines={fixedLines.length ? fixedLines : [DASH]} />
        </Value>
      </Row>
      <Row label={t('overview.topCategory')}>
        <Value loading={loading}>
          <Stack
            lines={
              topLines.length
                ? topLines.map((line, i) => `${line} ${topShareLines[i]}`)
                : [DASH]
            }
          />
        </Value>
      </Row>
      <Row label={t('overview.displayCurrency')}>
        <DisplayCurrencySelect />
      </Row>
      <Box sx={SavingsRowSx}>
        <Row
          label={`${t('overview.savingsRate')} (${t('insights.projected')})`}
        >
          <Value loading={savingsLoading} error={rateNegative}>
            {rate}
          </Value>
        </Row>
      </Box>
    </Box>
  );

  return (
    <Box sx={RootSx}>
      <Box sx={StripSx}>
        <Box sx={PeriodSx}>
          <PeriodMenu {...periodProps} />
        </Box>
        <Box sx={SpentSx}>
          <Box component='span' sx={SpentLabelSx}>
            <Muted>{t('overview.spent')}</Muted>
          </Box>
          <Value loading={loading}>{spent}</Value>
        </Box>
        <Box sx={WideOnlySx}>
          <Muted>{t('overview.fixedLabel')}</Muted>
          <Value loading={loading}>{dashIfEmpty(fixedShortLines)}</Value>
        </Box>
        <Box sx={WideOnlySx}>
          <Muted>{t('overview.top')}</Muted>
          <Value loading={loading}>{dashIfEmpty(topLines)}</Value>
        </Box>
        <Box sx={DividerSx} />
        <Box sx={SavingsSx} title={t('insights.projected')}>
          <Muted>{t('insights.savings')}</Muted>
          <Value loading={savingsLoading} error={rateNegative}>
            {rate}
          </Value>
        </Box>
        <Box sx={WideOnlySx}>
          <DisplayCurrencySelect />
        </Box>
        <Box sx={MoreSx}>
          <IconButton
            sx={MoreButtonSx}
            aria-label={t('overview.moreStats')}
            aria-haspopup='dialog'
            aria-expanded={Boolean(anchor)}
            onClick={e => setAnchor(e.currentTarget)}
          >
            <Box component='span' sx={DotsSx}>
              <MoreIcon sx={IconSx} />
            </Box>
            <Box component='span' sx={ChevronSx}>
              <ChevronDownIcon sx={IconSx} />
            </Box>
          </IconButton>
        </Box>
      </Box>

      {phone ? (
        <Drawer
          anchor='bottom'
          open={Boolean(anchor)}
          onClose={close}
          slotProps={{ paper: { sx: SheetSx } }}
        >
          <Box component='h2' sx={visuallyHidden}>
            {t('overview.moreStats')}
          </Box>
          {details}
        </Drawer>
      ) : (
        <Popover
          open={Boolean(anchor)}
          anchorEl={anchor}
          onClose={close}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          slotProps={{ paper: { sx: { width: 320 } } }}
        >
          {details}
        </Popover>
      )}
    </Box>
  );
};

// Styles
const RootSx: SxProps = {
  flex: 1,
  minWidth: 0,
  containerType: 'inline-size',
};

const StripSx: SxProps = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: 1.5,
  minHeight: 32,
  // Fixed, so a fallback glyph such as ₫ cannot make one item taller.
  lineHeight: '20px',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
};

const itemSx = {
  alignItems: 'baseline',
  gap: 0.5,
};

const PeriodSx: SxProps = {
  display: 'none',
  [MEDIUM]: { display: 'flex' },
};

const SpentSx: SxProps = {
  ...itemSx,
  display: 'none',
  [MEDIUM]: { display: 'flex' },
};

const SpentLabelSx: SxProps = {
  display: 'none',
  [WIDE]: { display: 'inline' },
};

const WideOnlySx: SxProps = {
  ...itemSx,
  display: 'none',
  [WIDE]: { display: 'flex' },
};

const DividerSx: SxProps = {
  display: 'none',
  width: '1px',
  height: 20,
  bgcolor: 'divider',
  [WIDE]: { display: 'block' },
};

// Narrower than this and the period, spent and savings no longer fit together.
const SavingsSx: SxProps = {
  ...itemSx,
  display: 'none',
  '@container (min-width: 380px)': { display: 'flex' },
};

const MoreSx: SxProps = {
  display: 'flex',
  [WIDE]: { display: 'none' },
};

// Same box, colour and full-bar-height hit area as the shell's own buttons.
const MoreButtonSx: SxProps = {
  position: 'relative',
  width: 32,
  height: 32,
  borderRadius: 1,
  color: 'text.primary',
  '&::after': {
    content: '""',
    position: 'absolute',
    inset: '-6px -4px',
  },
};

const IconSx: SxProps = { fontSize: 20 };

const DotsSx: SxProps = {
  display: 'flex',
  [MEDIUM]: { display: 'none' },
};

const ChevronSx: SxProps = {
  display: 'none',
  [MEDIUM]: { display: 'flex' },
};

const MutedSx: SxProps = {
  fontSize: 12,
  color: 'text.secondary',
};

const ValueSx: SxProps = {
  fontSize: 13,
  fontWeight: 500,
  ...tabularNums,
};

const PanelSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  gap: 1,
  p: 2,
};

const RowSx: SxProps = {
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  gap: 2,
};

const RowValueSx: SxProps = {
  textAlign: 'right',
};

const SavingsRowSx: SxProps = {
  pt: 1,
  borderTop: '1px solid',
  borderColor: 'divider',
};

const SheetSx: SxProps = {
  borderRadius: '12px 12px 0 0',
  pb: 'env(safe-area-inset-bottom, 0px)',
};
