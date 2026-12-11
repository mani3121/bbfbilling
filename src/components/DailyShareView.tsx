import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  Paper,
  Slider,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AccountBalanceWalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded';
import ConfirmationNumberRoundedIcon from '@mui/icons-material/ConfirmationNumberRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded';
import PrintRoundedIcon from '@mui/icons-material/PrintRounded';
import QrCode2RoundedIcon from '@mui/icons-material/QrCode2Rounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import { BillOrder, PaymentMethod, ShopSettings } from '../types/billing';
import {
  buildDailyShareReport,
  computeDailyMetrics,
  downloadOrdersCsv,
  formatCurrency,
  formatDateHeading,
  formatTime,
  formatToken,
} from '../utils/format';

interface DailyShareViewProps {
  orders: BillOrder[];
  settings: ShopSettings;
  onUpdateSharePercent: (percent: number) => void;
  onViewReceipt: (order: BillOrder) => void;
  onDeleteOrder: (orderId: string) => void;
  onResetDay: () => void;
  onNotify: (message: string) => void;
}

export function DailyShareView({
  orders,
  settings,
  onUpdateSharePercent,
  onViewReceipt,
  onDeleteOrder,
  onResetDay,
  onNotify,
}: DailyShareViewProps) {
  const [paymentFilter, setPaymentFilter] = useState<'ALL' | PaymentMethod>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const metrics = useMemo(() => computeDailyMetrics(orders), [orders]);

  const primaryAmount = (metrics.totalSales * settings.primarySharePercent) / 100;
  const secondaryAmount = metrics.totalSales - primaryAmount;

  const primaryCash = (metrics.cashTotal * settings.primarySharePercent) / 100;
  const primaryUpi = (metrics.upiTotal * settings.primarySharePercent) / 100;

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...orders]
      .sort((a, b) => b.tokenNumber - a.tokenNumber)
      .filter((order) => {
        const matchesPayment =
          paymentFilter === 'ALL' || order.paymentMethod === paymentFilter;
        const matchesQuery =
          !q ||
          formatToken(order.tokenNumber).toLowerCase().includes(q) ||
          order.items.some((i) => i.name.toLowerCase().includes(q)) ||
          (order.upiRef?.toLowerCase().includes(q) ?? false);
        return matchesPayment && matchesQuery;
      });
  }, [orders, paymentFilter, searchQuery]);

  const handleCopyShareReport = async () => {
    const report = buildDailyShareReport(orders, settings);
    try {
      await navigator.clipboard.writeText(report);
      onNotify('Daily Share summary copied — ready to paste in WhatsApp!');
    } catch {
      onNotify('Could not access clipboard automatically.');
    }
  };

  return (
    <Stack spacing={3}>
      {/* Top Action Header */}
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        alignItems={{ md: 'center' }}
        justifyContent="space-between"
        className="no-print"
      >
        <Box>
          <Typography variant="h5">Daily Share & Collection Summary</Typography>
          <Typography variant="body2" color="text.secondary">
            {settings.shopName} • {formatDateHeading()}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Button
            variant="contained"
            startIcon={<ContentCopyRoundedIcon />}
            onClick={handleCopyShareReport}
          >
            Share Daily Report
          </Button>
          <Button
            variant="outlined"
            startIcon={<DownloadRoundedIcon />}
            disabled={orders.length === 0}
            onClick={() => downloadOrdersCsv(orders, settings)}
          >
            Export CSV
          </Button>
          <Button
            variant="outlined"
            startIcon={<PrintRoundedIcon />}
            onClick={() => window.print()}
          >
            Print
          </Button>
          <Button
            variant="outlined"
            color="error"
            startIcon={<RestartAltRoundedIcon />}
            onClick={() => setConfirmResetOpen(true)}
          >
            Start Fresh Day
          </Button>
        </Stack>
      </Stack>

      {/* KPI Cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, minmax(0, 1fr))',
            lg: 'repeat(4, minmax(0, 1fr))',
          },
          gap: 2,
        }}
      >
        <Card
          sx={{
            borderRadius: 4,
            background: 'linear-gradient(135deg, #093545 0%, #0E4D64 100%)',
            color: '#FFFFFF',
            borderColor: '#C69738',
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Box>
                <Typography variant="caption" sx={{ color: '#F6D87E', fontWeight: 700 }}>
                  TOTAL DAILY SALES
                </Typography>
                <Typography variant="h4" fontWeight={800} sx={{ mt: 0.5 }}>
                  {formatCurrency(metrics.totalSales)}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.85 }}>
                  Across {metrics.orderCount} completed bills
                </Typography>
              </Box>
              <TrendingUpRoundedIcon sx={{ color: '#F6D87E' }} />
            </Stack>
          </CardContent>
        </Card>

        <Card sx={{ borderRadius: 4 }}>
          <CardContent sx={{ p: 2.5 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>
                  CASH COLLECTION
                </Typography>
                <Typography variant="h4" fontWeight={800} color="success.main" sx={{ mt: 0.5 }}>
                  {formatCurrency(metrics.cashTotal)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {metrics.cashCount} bills • {metrics.cashPercent}% share
                </Typography>
              </Box>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 2.5,
                  bgcolor: '#D7F4DF',
                  color: '#1B6D3B',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <PaymentsRoundedIcon fontSize="small" />
              </Box>
            </Stack>
          </CardContent>
        </Card>

        <Card sx={{ borderRadius: 4 }}>
          <CardContent sx={{ p: 2.5 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>
                  UPI COLLECTION
                </Typography>
                <Typography variant="h4" fontWeight={800} color="info.main" sx={{ mt: 0.5 }}>
                  {formatCurrency(metrics.upiTotal)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {metrics.upiCount} bills • {metrics.upiPercent}% share
                </Typography>
              </Box>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 2.5,
                  bgcolor: '#DCEBFF',
                  color: '#1B5E9E',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <QrCode2RoundedIcon fontSize="small" />
              </Box>
            </Stack>
          </CardContent>
        </Card>

        <Card sx={{ borderRadius: 4 }}>
          <CardContent sx={{ p: 2.5 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>
                  AVG BILL VALUE
                </Typography>
                <Typography variant="h4" fontWeight={800} sx={{ mt: 0.5 }}>
                  {formatCurrency(
                    metrics.orderCount > 0 ? Math.round(metrics.totalSales / metrics.orderCount) : 0
                  )}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {metrics.orderCount} tokens issued today
                </Typography>
              </Box>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 2.5,
                  bgcolor: '#E5EFED',
                  color: 'primary.dark',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <ConfirmationNumberRoundedIcon fontSize="small" />
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Box>

      {/* Cash vs UPI Visual Split + Daily Share Calculator */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1fr 1.25fr' },
          gap: 2.5,
        }}
      >
        {/* Payment Mode Share */}
        <Card sx={{ borderRadius: 4 }}>
          <CardContent sx={{ p: 2.5 }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
              <AccountBalanceWalletRoundedIcon color="primary" />
              <Typography variant="subtitle1">Cash vs UPI Share</Typography>
            </Stack>

            <Box
              sx={{
                height: 22,
                borderRadius: 999,
                overflow: 'hidden',
                display: 'flex',
                bgcolor: '#E7ECEA',
                mb: 2,
              }}
            >
              {metrics.totalSales > 0 && (
                <>
                  <Box
                    sx={{
                      width: `${metrics.cashPercent}%`,
                      bgcolor: 'success.main',
                      transition: 'width 0.3s ease',
                    }}
                  />
                  <Box
                    sx={{
                      width: `${metrics.upiPercent}%`,
                      bgcolor: 'info.main',
                      transition: 'width 0.3s ease',
                    }}
                  />
                </>
              )}
            </Box>

            <Stack spacing={1.5}>
              <Paper
                variant="outlined"
                sx={{ p: 1.5, borderRadius: 3, bgcolor: '#F4FBF6', borderColor: '#C6EAD1' }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: 'success.main' }} />
                    <Typography variant="body2" fontWeight={700}>
                      Paid by Cash ({metrics.cashCount})
                    </Typography>
                  </Stack>
                  <Typography variant="subtitle1" fontWeight={800} color="success.main">
                    {formatCurrency(metrics.cashTotal)} ({metrics.cashPercent}%)
                  </Typography>
                </Stack>
              </Paper>

              <Paper
                variant="outlined"
                sx={{ p: 1.5, borderRadius: 3, bgcolor: '#F4F8FD', borderColor: '#C6DDF7' }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: 'info.main' }} />
                    <Typography variant="body2" fontWeight={700}>
                      Paid by UPI ({metrics.upiCount})
                    </Typography>
                  </Stack>
                  <Typography variant="subtitle1" fontWeight={800} color="info.main">
                    {formatCurrency(metrics.upiTotal)} ({metrics.upiPercent}%)
                  </Typography>
                </Stack>
              </Paper>
            </Stack>
          </CardContent>
        </Card>

        {/* Daily Share Split Calculator */}
        <Card sx={{ borderRadius: 4 }}>
          <CardContent sx={{ p: 2.5 }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mb: 1 }}
            >
              <Typography variant="subtitle1">Daily Share Split</Typography>
              <Chip
                size="small"
                label={`${settings.primarySharePercent}% / ${100 - settings.primarySharePercent}%`}
                color="primary"
                variant="outlined"
              />
            </Stack>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
              Adjust how today&apos;s total collection is divided between counter/owner and partner/stock reserve.
            </Typography>

            <Slider
              value={settings.primarySharePercent}
              min={0}
              max={100}
              step={5}
              onChange={(_, val) =>
                onUpdateSharePercent(Array.isArray(val) ? val[0] : val)
              }
              valueLabelDisplay="auto"
              className="no-print"
              sx={{ mb: 2 }}
            />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 1.5,
              }}
            >
              <Paper
                variant="outlined"
                sx={{ p: 1.75, borderRadius: 3, bgcolor: '#F3FAF8', borderColor: '#B8DED7' }}
              >
                <Typography variant="caption" color="text.secondary" fontWeight={700}>
                  {settings.primaryShareLabel.toUpperCase()} ({settings.primarySharePercent}%)
                </Typography>
                <Typography variant="h5" fontWeight={800} color="primary.dark" sx={{ my: 0.5 }}>
                  {formatCurrency(primaryAmount)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Cash {formatCurrency(primaryCash)} • UPI {formatCurrency(primaryUpi)}
                </Typography>
              </Paper>

              <Paper variant="outlined" sx={{ p: 1.75, borderRadius: 3, bgcolor: '#FAFBFB' }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>
                  {settings.secondaryShareLabel.toUpperCase()} ({100 - settings.primarySharePercent}%)
                </Typography>
                <Typography variant="h5" fontWeight={800} sx={{ my: 0.5 }}>
                  {formatCurrency(secondaryAmount)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Cash {formatCurrency(metrics.cashTotal - primaryCash)} • UPI{' '}
                  {formatCurrency(metrics.upiTotal - primaryUpi)}
                </Typography>
              </Paper>
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Today's Billed Orders Table */}
      <Card sx={{ borderRadius: 4 }}>
        <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            alignItems={{ sm: 'center' }}
            justifyContent="space-between"
            sx={{ mb: 2 }}
          >
            <Typography variant="subtitle1">Today&apos;s Billed Orders</Typography>

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
              {(['ALL', 'CASH', 'UPI'] as const).map((mode) => (
                <Chip
                  key={mode}
                  size="small"
                  label={mode === 'ALL' ? 'All Modes' : mode}
                  clickable
                  color={paymentFilter === mode ? 'primary' : 'default'}
                  variant={paymentFilter === mode ? 'filled' : 'outlined'}
                  onClick={() => setPaymentFilter(mode)}
                />
              ))}
              <TextField
                size="small"
                placeholder="Search token or item..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{ width: { xs: '100%', sm: 220 } }}
              />
            </Stack>
          </Stack>

          <Divider sx={{ mb: 1 }} />

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Token</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Time</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Items</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Payment</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    Amount
                  </TableCell>
                  <TableCell align="right" className="no-print" sx={{ fontWeight: 700 }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id} hover>
                    <TableCell>
                      <Typography
                        variant="body2"
                        fontWeight={800}
                        sx={{ fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {formatToken(order.tokenNumber)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {formatTime(order.createdAt)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {order.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={
                          order.paymentMethod === 'UPI' && order.upiRef
                            ? `UPI #${order.upiRef}`
                            : order.paymentMethod
                        }
                        color={order.paymentMethod === 'CASH' ? 'success' : 'info'}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight={800}>
                        {formatCurrency(order.total)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right" className="no-print">
                      <Tooltip title="View / Reprint Bill">
                        <IconButton size="small" onClick={() => onViewReceipt(order)}>
                          <PrintRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Remove Bill">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => onDeleteOrder(order.id)}
                        >
                          <DeleteOutlineRoundedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}

                {filteredOrders.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        No matching bills found for today.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Start Fresh Day Confirmation */}
      <Dialog open={confirmResetOpen} onClose={() => setConfirmResetOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle fontWeight={700}>Start a Fresh Day?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            This will clear today&apos;s {orders.length} billed orders and reset the next order token
            back to <strong>#001</strong>. Consider exporting CSV or copying the Daily Share report
            first.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setConfirmResetOpen(false)} color="inherit">
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              onResetDay();
              setConfirmResetOpen(false);
            }}
          >
            Reset Day & Tokens
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
