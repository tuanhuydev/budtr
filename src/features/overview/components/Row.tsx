import { Box, SxProps } from '@mui/material';
import { ReactNode } from 'react';

interface RowProps {
  left: ReactNode;
  /** Without it, `left` fills the whole row. */
  right?: ReactNode;
}

interface Row3Props {
  a: ReactNode;
  b: ReactNode;
  c: ReactNode;
}

// 7/5 split shared by every row so the vertical hairline lines up.
export const Row = ({ left, right }: RowProps) => (
  <Box sx={RowSx}>
    <Box sx={{ ...CellSx, flex: { xs: '7 1 520px', xl: '7 1 0' } }}>{left}</Box>
    {right ? (
      <Box sx={{ ...CellSx, flex: { xs: '5 1 340px', xl: '5 1 0' } }}>
        {right}
      </Box>
    ) : null}
  </Box>
);

// xl only: 4/3/5, so the 4+3 divider lines up with the 7/5 one.
export const Row3 = ({ a, b, c }: Row3Props) => (
  <Box sx={{ ...RowSx, flexWrap: 'nowrap' }}>
    <Box sx={{ ...CellSx, flex: '4 1 0' }}>{a}</Box>
    <Box sx={{ ...CellSx, flex: '3 1 0' }}>{b}</Box>
    <Box sx={{ ...CellSx, flex: '5 1 0' }}>{c}</Box>
  </Box>
);

// Styles
const RowSx: SxProps = {
  display: 'flex',
  flexWrap: { xs: 'wrap', xl: 'nowrap' },
  gap: '1px',
  bgcolor: 'divider',
};

const CellSx: SxProps = {
  minWidth: 0,
  bgcolor: 'background.paper',
};
