import { Box } from '@mui/material';
import bbfLogoImg from '../assets/bbf-logo.png';

interface BbfLogoProps {
  size?: number;
}

export function BbfLogo({ size = 68 }: BbfLogoProps) {
  return (
    <Box
      sx={{
        width: size,
        height: size,
        borderRadius: '16px',
        overflow: 'hidden',
        flexShrink: 0,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '2px solid #F6D87E',
        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.32)',
        bgcolor: '#0D4A60',
      }}
    >
      <Box
        component="img"
        src={bbfLogoImg}
        alt="BBF — The Taste Is Here"
        sx={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
        }}
      />
    </Box>
  );
}
