import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import DoneAllRoundedIcon from '@mui/icons-material/DoneAllRounded';
import NotificationsActiveRoundedIcon from '@mui/icons-material/NotificationsActiveRounded';
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded';
import PrintRoundedIcon from '@mui/icons-material/PrintRounded';
import QrCode2RoundedIcon from '@mui/icons-material/QrCode2Rounded';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import SoupKitchenRoundedIcon from '@mui/icons-material/SoupKitchenRounded';
import { BillOrder, TokenStatus } from '../types/billing';
import { formatCurrency, formatTime, formatToken } from '../utils/format';

interface TokenBoardProps {
  orders: BillOrder[];
  onUpdateStatus: (orderId: string, status: TokenStatus) => void;
  onViewReceipt: (order: BillOrder) => void;
}

const STATUS_META: Record<
  TokenStatus,
  {
    label: string;
    chipBg: string;
    chipColor: string;
    border: string;
  }
> = {
  PREPARING: {
    label: 'Preparing',
    chipBg: '#FFF0D6',
    chipColor: '#9A4D00',
    border: '#F5CA82',
  },
  READY: {
    label: 'Ready for Pickup',
    chipBg: '#D7F4DF',
    chipColor: '#135A2E',
    border: '#7ED09B',
  },
  SERVED: {
    label: 'Served',
    chipBg: '#EAEFEF',
    chipColor: '#4B5754',
    border: '#DCE4E1',
  },
};

export function TokenBoard({ orders, onUpdateStatus, onViewReceipt }: TokenBoardProps) {
  const [filter, setFilter] = useState<'ALL' | TokenStatus>('ALL');

  const counts = useMemo(
    () => ({
      PREPARING: orders.filter((o) => o.tokenStatus === 'PREPARING').length,
      READY: orders.filter((o) => o.tokenStatus === 'READY').length,
      SERVED: orders.filter((o) => o.tokenStatus === 'SERVED').length,
    }),
    [orders]
  );

  const visibleOrders = useMemo(() => {
    const sorted = [...orders].sort((a, b) => {
      const rank: Record<TokenStatus, number> = { READY: 0, PREPARING: 1, SERVED: 2 };
      if (rank[a.tokenStatus] !== rank[b.tokenStatus]) {
        return rank[a.tokenStatus] - rank[b.tokenStatus];
      }
      return b.tokenNumber - a.tokenNumber;
    });
    if (filter === 'ALL') return sorted;
    return sorted.filter((o) => o.tokenStatus === filter);
  }, [orders, filter]);

  return (
    <Stack spacing={2.5}>
      {/* Status Summary Strip */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
          gap: 2,
        }}
      >
        <Card
          onClick={() => setFilter(filter === 'PREPARING' ? 'ALL' : 'PREPARING')}
          sx={{
            borderRadius: 4,
            cursor: 'pointer',
            bgcolor: filter === 'PREPARING' ? '#FFF8EB' : '#FFFFFF',
            borderColor: filter === 'PREPARING' ? '#E8A842' : 'divider',
          }}
        >
          <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                PREPARING
              </Typography>
              <Typography variant="h4" fontWeight={800} color="warning.main">
                {counts.PREPARING}
              </Typography>
            </Box>
            <Box
              sx={{
                width: 46,
                height: 46,
                borderRadius: 3,
                bgcolor: '#FFF0D6',
                color: '#B25E09',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <SoupKitchenRoundedIcon />
            </Box>
          </CardContent>
        </Card>

        <Card
          onClick={() => setFilter(filter === 'READY' ? 'ALL' : 'READY')}
          sx={{
            borderRadius: 4,
            cursor: 'pointer',
            bgcolor: filter === 'READY' ? '#EEFBF2' : '#FFFFFF',
            borderColor: filter === 'READY' ? '#58BA7D' : 'divider',
          }}
        >
          <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                READY FOR PICKUP
              </Typography>
              <Typography variant="h4" fontWeight={800} color="success.main">
                {counts.READY}
              </Typography>
            </Box>
            <Box
              sx={{
                width: 46,
                height: 46,
                borderRadius: 3,
                bgcolor: '#D7F4DF',
                color: '#1B6D3B',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <NotificationsActiveRoundedIcon />
            </Box>
          </CardContent>
        </Card>

        <Card
          onClick={() => setFilter(filter === 'SERVED' ? 'ALL' : 'SERVED')}
          sx={{
            borderRadius: 4,
            cursor: 'pointer',
            bgcolor: filter === 'SERVED' ? '#F1F5F4' : '#FFFFFF',
            borderColor: filter === 'SERVED' ? 'primary.main' : 'divider',
          }}
        >
          <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                SERVED / COMPLETED
              </Typography>
              <Typography variant="h4" fontWeight={800}>
                {counts.SERVED}
              </Typography>
            </Box>
            <Box
              sx={{
                width: 46,
                height: 46,
                borderRadius: 3,
                bgcolor: '#E7EEEC',
                color: '#344642',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <DoneAllRoundedIcon />
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Filter Bar */}
      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
        {(['ALL', 'READY', 'PREPARING', 'SERVED'] as const).map((status) => (
          <Chip
            key={status}
            label={
              status === 'ALL'
                ? `All Tokens (${orders.length})`
                : `${STATUS_META[status].label} (${counts[status]})`
            }
            clickable
            color={filter === status ? 'primary' : 'default'}
            variant={filter === status ? 'filled' : 'outlined'}
            onClick={() => setFilter(status)}
          />
        ))}
      </Stack>

      {/* Token Cards */}
      {visibleOrders.length === 0 ? (
        <Card sx={{ borderRadius: 4, p: 5, textAlign: 'center' }}>
          <Typography variant="subtitle1" fontWeight={700}>
            No tokens in this view
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            New orders billed from the Billing Counter will appear here automatically.
          </Typography>
        </Card>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
              lg: 'repeat(3, minmax(0, 1fr))',
            },
            gap: 2,
          }}
        >
          {visibleOrders.map((order) => {
            const meta = STATUS_META[order.tokenStatus];
            return (
              <Card
                key={order.id}
                sx={{
                  borderRadius: 4,
                  borderWidth: order.tokenStatus === 'READY' ? 2 : 1,
                  borderColor: meta.border,
                  opacity: order.tokenStatus === 'SERVED' ? 0.84 : 1,
                }}
              >
                <CardContent sx={{ p: 2.25 }}>
                  <Stack
                    direction="row"
                    alignItems="flex-start"
                    justifyContent="space-between"
                    spacing={1}
                    sx={{ mb: 1.5 }}
                  >
                    <Box>
                      <Typography
                        variant="h4"
                        sx={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontWeight: 800,
                          lineHeight: 1,
                        }}
                      >
                        {formatToken(order.tokenNumber)}
                      </Typography>
                      <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: 0.75 }}>
                        <ScheduleRoundedIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="caption" color="text.secondary">
                          {formatTime(order.createdAt)} •{' '}
                          {order.orderType === 'DINE_IN' ? 'Dine-In' : 'Parcel'}
                        </Typography>
                      </Stack>
                    </Box>

                    <Stack alignItems="flex-end" spacing={0.75}>
                      <Chip
                        size="small"
                        label={meta.label}
                        sx={{
                          bgcolor: meta.chipBg,
                          color: meta.chipColor,
                          fontWeight: 700,
                        }}
                      />
                      <Chip
                        size="small"
                        icon={
                          order.paymentMethod === 'CASH' ? (
                            <PaymentsRoundedIcon sx={{ fontSize: 14 }} />
                          ) : (
                            <QrCode2RoundedIcon sx={{ fontSize: 14 }} />
                          )
                        }
                        label={`${order.paymentMethod} • ${formatCurrency(order.total)}`}
                        variant="outlined"
                        sx={{ height: 24, fontSize: '0.72rem' }}
                      />
                    </Stack>
                  </Stack>

                  <Divider sx={{ my: 1.25 }} />

                  <Stack spacing={0.6} sx={{ minHeight: 72, mb: 1.5 }}>
                    {order.items.map((item) => (
                      <Box
                        key={item.id}
                        sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}
                      >
                        <Typography variant="body2" fontWeight={600}>
                          {item.quantity} × {item.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {formatCurrency(item.price * item.quantity)}
                        </Typography>
                      </Box>
                    ))}
                    {order.customerNote && (
                      <Typography variant="caption" color="warning.main" fontWeight={600}>
                        Note: {order.customerNote}
                      </Typography>
                    )}
                  </Stack>

                  <Stack direction="row" spacing={1} alignItems="center">
                    {order.tokenStatus === 'PREPARING' && (
                      <Button
                        variant="contained"
                        color="success"
                        size="small"
                        fullWidth
                        startIcon={<NotificationsActiveRoundedIcon />}
                        onClick={() => onUpdateStatus(order.id, 'READY')}
                      >
                        Mark Ready
                      </Button>
                    )}
                    {order.tokenStatus === 'READY' && (
                      <Button
                        variant="contained"
                        color="primary"
                        size="small"
                        fullWidth
                        startIcon={<CheckCircleRoundedIcon />}
                        onClick={() => onUpdateStatus(order.id, 'SERVED')}
                      >
                        Mark Served
                      </Button>
                    )}
                    {order.tokenStatus === 'SERVED' && (
                      <Button
                        variant="outlined"
                        color="inherit"
                        size="small"
                        fullWidth
                        onClick={() => onUpdateStatus(order.id, 'PREPARING')}
                      >
                        Reopen Token
                      </Button>
                    )}

                    <Tooltip title="View / Print Bill Slip">
                      <IconButton
                        size="small"
                        onClick={() => onViewReceipt(order)}
                        sx={{ border: '1px solid', borderColor: 'divider' }}
                      >
                        <PrintRoundedIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}
    </Stack>
  );
}
