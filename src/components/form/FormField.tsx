import { Box, SxProps, Typography } from '@mui/material';
import { ReactNode } from 'react';

interface FormFieldProps {
  htmlFor: string;
  label: string;
  children: ReactNode;
}

/** A label above its control. */
export const FormField = ({ htmlFor, label, children }: FormFieldProps) => (
  <Box>
    <Typography
      component='label'
      htmlFor={htmlFor}
      variant='caption'
      sx={fieldLabelSx}
    >
      {label}
    </Typography>
    {children}
  </Box>
);

const fieldLabelSx: SxProps = {
  display: 'block',
  mb: 0.5,
  fontWeight: 500,
  color: 'text.secondary',
};
