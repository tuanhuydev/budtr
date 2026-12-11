import MoreVertIcon from '@mui/icons-material/MoreVert';
import { Box, IconButton, Typography } from '@mui/material';
import { DataGrid, GridColDef, GridPaginationModel } from '@mui/x-data-grid';
import { viVN } from '@mui/x-data-grid/locales';
import { useMemo } from 'react';

import { EmptyState } from '@/components/ui/EmptyState';
import { useDisplayCurrency } from '@/hooks/useDisplayCurrency';
import { useBudtrTranslation } from '@/hooks/useI18n';
import { Transaction } from '@/types/transaction';
import { formatTransactionAmount } from '@/utils/transactionFormatter';

interface TransactionTableProps {
  transactions: Transaction[];
  rowCount: number;
  paginationModel: GridPaginationModel;
  onPaginationModelChange: (model: GridPaginationModel) => void;
  loading: boolean;
  onMenuClick: (
    event: React.MouseEvent<HTMLElement>,
    transaction: Transaction
  ) => void;
}

export const TransactionTable = ({
  transactions,
  rowCount,
  paginationModel,
  onPaginationModelChange,
  loading,
  onMenuClick,
}: TransactionTableProps) => {
  const { t, i18n } = useBudtrTranslation();
  const language = i18n?.language ?? 'en';
  const [displayCurrency] = useDisplayCurrency();

  const columns = useMemo<GridColDef[]>(
    () => [
      { field: 'id', headerName: t('transactions.id'), width: 90 },
      {
        field: 'amount',
        headerName: t('transactions.amount'),
        width: 180,
        renderCell: params => {
          const { displayText, color } = formatTransactionAmount(
            params.row.amount,
            params.row.type,
            params.row.currency || displayCurrency
          );
          return (
            <Typography variant='body2' sx={{ ...amountCellSx, color }}>
              {displayText}
            </Typography>
          );
        },
      },
      {
        field: 'category',
        headerName: t('transactions.category'),
        width: 150,
        renderCell: params =>
          params.row?.category
            ? t(`categories.${params.row.category}`)
            : t(`categories.OTHER`),
      },
      {
        field: 'behavior',
        headerName: t('transactions.behavior'),
        width: 100,
        renderCell: params =>
          params.row?.behavior
            ? t(`transactions.${params.row.behavior}`)
            : t(`categories.OTHER`),
      },
      {
        field: 'createdAt',
        headerName: t('transactions.createdAt'),
        width: 180,
        valueFormatter: value => new Date(value).toLocaleDateString(language),
      },
      {
        field: 'description',
        headerName: t('transactions.description'),
        flex: 1,
        minWidth: 200,
        renderCell: params => (
          <Typography variant='body2' sx={descriptionCellSx}>
            {params.row.description || t('transactions.noDescription')}
          </Typography>
        ),
      },
      {
        field: 'actions',
        headerName: t('transactions.actions'),
        width: 100,
        sortable: false,
        renderCell: params => (
          <IconButton onClick={e => onMenuClick(e, params.row)}>
            <MoreVertIcon />
          </IconButton>
        ),
      },
    ],
    [t, language, onMenuClick, displayCurrency]
  );

  return (
    <Box sx={{ flex: 1, minWidth: 0, minHeight: { xs: 300, md: 0 } }}>
      <DataGrid
        rows={transactions}
        columns={columns}
        rowCount={rowCount}
        paginationModel={paginationModel}
        onPaginationModelChange={onPaginationModelChange}
        pageSizeOptions={[5, 10, 25, 50]}
        paginationMode='server'
        loading={loading}
        disableRowSelectionOnClick
        disableColumnSorting
        disableColumnMenu
        slots={emptySlots}
        // Pagination footer and other built-in grid text.
        localeText={language.startsWith('vi') ? viLocaleText : undefined}
        sx={{
          // The default overlay is too short for the empty state.
          '--DataGrid-overlayHeight': '160px',
          '& .MuiDataGrid-cell:focus': {
            outline: 'none',
          },
        }}
      />
    </Box>
  );
};

const viLocaleText = {
  ...viVN.components.MuiDataGrid.defaultProps.localeText,
  // The bundled locale leaves the row range in English.
  paginationDisplayedRows: ({
    from,
    to,
    count,
  }: {
    from: number;
    to: number;
    count: number;
  }) => `${from}–${to} trong ${count}`,
};

const emptySlots = {
  noRowsOverlay: () => <EmptyState />,
  noResultsOverlay: () => <EmptyState />,
};

const amountCellSx = {
  fontWeight: 600,
  height: '100%',
  display: 'flex',
  alignItems: 'center',
};

const descriptionCellSx = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
};
