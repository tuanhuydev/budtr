import { Box, Button, SxProps, Typography } from '@mui/material';

interface SetupPromptProps {
  hint: string;
  action: string;
  onClick: () => void;
}

/** Shown while the profile lacks what a widget needs. */
export const SetupPrompt = ({ hint, action, onClick }: SetupPromptProps) => (
  <Box sx={RootSx}>
    <Typography variant='body2' color='text.secondary'>
      {hint}
    </Typography>
    <Button onClick={onClick}>{action}</Button>
  </Box>
);

const RootSx: SxProps = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 1.5,
  minHeight: 160,
  textAlign: 'center',
};
