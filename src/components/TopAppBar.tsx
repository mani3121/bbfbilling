import {
  AppBar,
  Badge,
  Box,
  Chip,
  IconButton,
  Stack,
  Tab,
  Tabs,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import ConfirmationNumberRoundedIcon from '@mui/icons-material/ConfirmationNumberRounded';
import PieChartRoundedIcon from '@mui/icons-material/PieChartRounded';
import PointOfSaleRoundedIcon from '@mui/icons-material/PointOfSaleRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import { ShopSettings } from '../types/billing';
import { formatCurrency, formatDateHeading, formatToken } from '../utils/format';
import { BbfLogo } from './BbfLogo';

export type AppTab = 'billing' | 'tokens' | 'daily';

interface TopAppBarProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  settings: ShopSettings;
  nextToken: number;
  todayTotal: number;
  activeTokensCount: number;
  onOpenSettings: () => void;
}

export function TopAppBar({
  activeTab,
  onTabChange,
  settings,
  nextToken,
  todayTotal,
  activeTokensCount,
  onOpenSettings,
}: TopAppBarProps) {
  return (
    <AppBar
      position="sticky"
      elevation={0}
      className="no-print"
      sx={{
        background: 'linear-gradient(135deg, #093545 0%, #0E4D64 60%, #115B74 100%)',
        color: '#FFFDF7',
        borderBottom: '2px solid #C69738',
      }}
    >
      <Toolbar
        sx={{
          maxWidth: 1400,
          width: '100%',
          mx: 'auto',
          px: { xs: 2, sm: 3 },
          py: 1,
          gap: 2,
          flexWrap: 'wrap',
        }}
      >
        <Stack direction="row" spacing={1.75} alignItems="center" sx={{ flexGrow: 1, minWidth: 250 }}>
          <BbfLogo size={68} />
          <Box>
            <Typography
              variant="h6"
              sx={{
                lineHeight: 1.15,
                color: '#F6D87E',
                textShadow: '0 1px 2px rgba(0,0,0,0.35)',
              }}
            >
              {settings.shopName}
            </Typography>
            <Typography variant="caption" sx={{ display: 'block', color: 'rgba(255, 249, 232, 0.8)' }}>
              {settings.shopTagline} • {formatDateHeading()}
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
          <Chip
            icon={<ConfirmationNumberRoundedIcon fontSize="small" sx={{ color: '#F6D87E !important' }} />}
            label={`Next Token ${formatToken(nextToken)}`}
            variant="outlined"
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.08)',
              color: '#FFFDF7',
              borderColor: 'rgba(246, 216, 126, 0.5)',
            }}
          />
          <Chip
            label={`Today: ${formatCurrency(todayTotal)}`}
            sx={{
              bgcolor: '#C69738',
              color: '#092B38',
              fontWeight: 800,
            }}
          />
          <Tooltip title="Shop & Daily Share Settings">
            <IconButton
              onClick={onOpenSettings}
              size="small"
              sx={{
                border: '1px solid rgba(246, 216, 126, 0.45)',
                color: '#F6D87E',
                bgcolor: 'rgba(255,255,255,0.06)',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.14)' },
              }}
            >
              <SettingsRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      </Toolbar>

      <Box sx={{ maxWidth: 1400, width: '100%', mx: 'auto', px: { xs: 1, sm: 3 } }}>
        <Tabs
          value={activeTab}
          onChange={(_, val: AppTab) => onTabChange(val)}
          variant="scrollable"
          scrollButtons="auto"
          TabIndicatorProps={{
            sx: {
              height: 3,
              borderRadius: '3px 3px 0 0',
              bgcolor: '#F6D87E',
            },
          }}
          sx={{
            minHeight: 48,
            '& .MuiTab-root': {
              minHeight: 48,
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.92rem',
              px: 2.5,
              color: 'rgba(255, 253, 247, 0.72)',
              '&.Mui-selected': {
                color: '#F6D87E',
              },
            },
          }}
        >
          <Tab
            value="billing"
            icon={<PointOfSaleRoundedIcon fontSize="small" />}
            iconPosition="start"
            label="Billing Counter"
          />
          <Tab
            value="tokens"
            icon={
              <Badge
                badgeContent={activeTokensCount}
                color="secondary"
                sx={{ '& .MuiBadge-badge': { fontSize: '0.68rem', minWidth: 18, height: 18, fontWeight: 800 } }}
              >
                <ConfirmationNumberRoundedIcon fontSize="small" />
              </Badge>
            }
            iconPosition="start"
            label="Token Board"
          />
          <Tab
            value="daily"
            icon={<PieChartRoundedIcon fontSize="small" />}
            iconPosition="start"
            label="Daily Share & Bills"
          />
        </Tabs>
      </Box>
    </AppBar>
  );
}
