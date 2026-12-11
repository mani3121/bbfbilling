import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded';
import PrintRoundedIcon from '@mui/icons-material/PrintRounded';
import QrCode2RoundedIcon from '@mui/icons-material/QrCode2Rounded';
import { BillOrder, ShopSettings } from '../types/billing';
import { formatCurrency, formatDateHeading, formatTime, formatToken } from '../utils/format';
import { BbfLogo } from './BbfLogo';

interface ReceiptDialogProps {
  order: BillOrder | null;
  settings: ShopSettings;
  onClose: () => void;
}

export function ReceiptDialog({ order, settings, onClose }: ReceiptDialogProps) {
  if (!order) return null;

  const changeDue =
    order.paymentMethod === 'CASH' && order.cashReceived !== undefined
      ? Math.max(0, order.cashReceived - order.total)
      : 0;

  return (
    <Dialog
      open={Boolean(order)}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 4,
          overflow: 'hidden',
        },
      }}
    >
      <Box
        className="no-print"
        sx={{
          px: 2.5,
          py: 1.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          bgcolor: '#0B3E51',
          color: '#FFFDF7',
          borderBottom: '2px solid #C69738',
        }}
      >
        <Typography variant="subtitle1" sx={{ color: '#F6D87E' }}>
          Bill & Order Token
        </Typography>
        <IconButton size="small" onClick={onClose} sx={{ color: '#FFFDF7' }}>
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: 3, bgcolor: '#F4F2EA' }}>
        <Box
          sx={{
            bgcolor: '#FFFFFF',
            border: '1px dashed #C69738',
            borderRadius: 2.5,
            p: 2.5,
            fontFamily: "'JetBrains Mono', monospace",
          }}
        >
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <Box sx={{ mb: 1.25 }}>
              <BbfLogo size={104} />
            </Box>
            <Typography
              variant="subtitle1"
              sx={{ fontFamily: "'Cinzel', Georgia, serif", fontWeight: 800, color: '#0E4D64' }}
            >
              {settings.shopName.toUpperCase()}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              {settings.shopTagline}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {formatDateHeading(new Date(order.createdAt))} • {formatTime(order.createdAt)}
            </Typography>
          </Box>

          <Box
            sx={{
              background: 'linear-gradient(135deg, #093545 0%, #0E4D64 100%)',
              color: '#FFFFFF',
              borderRadius: 2,
              border: '1px solid #C69738',
              py: 1.5,
              px: 2,
              textAlign: 'center',
              mb: 2,
            }}
          >
            <Typography
              variant="caption"
              sx={{ display: 'block', color: '#F6D87E', letterSpacing: '0.14em' }}
            >
              ORDER TOKEN
            </Typography>
            <Typography
              variant="h4"
              sx={{
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 800,
                letterSpacing: '0.06em',
              }}
            >
              {formatToken(order.tokenNumber)}
            </Typography>
            <Chip
              size="small"
              label={order.orderType === 'DINE_IN' ? 'DINE-IN' : 'PARCEL'}
              sx={{
                mt: 0.5,
                height: 22,
                bgcolor: 'rgba(198, 151, 56, 0.25)',
                color: '#F6D87E',
                fontSize: '0.7rem',
              }}
            />
          </Box>

          <Divider sx={{ borderStyle: 'dashed', mb: 1.5 }} />

          <Stack spacing={1} sx={{ mb: 1.5 }}>
            {order.items.map((item) => (
              <Box
                key={item.id}
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 1,
                }}
              >
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, fontFamily: 'inherit' }}>
                    {item.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {item.quantity} × {formatCurrency(item.price)}
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 700, fontFamily: 'inherit' }}>
                  {formatCurrency(item.price * item.quantity)}
                </Typography>
              </Box>
            ))}
          </Stack>

          <Divider sx={{ borderStyle: 'dashed', my: 1.5 }} />

          <Stack spacing={0.5}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">
                Items Subtotal
              </Typography>
              <Typography variant="body2">{formatCurrency(order.subtotal)}</Typography>
            </Box>
            {order.parcelFee > 0 && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">
                  Parcel Charge
                </Typography>
                <Typography variant="body2">+{formatCurrency(order.parcelFee)}</Typography>
              </Box>
            )}
            {order.discount > 0 && (
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="success.main">
                  Discount
                </Typography>
                <Typography variant="body2" color="success.main">
                  -{formatCurrency(order.discount)}
                </Typography>
              </Box>
            )}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                pt: 0.75,
                mt: 0.5,
                borderTop: '1px solid #DDD6C3',
              }}
            >
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                GRAND TOTAL
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                {formatCurrency(order.total)}
              </Typography>
            </Box>
          </Stack>

          <Box
            sx={{
              mt: 2,
              p: 1.25,
              borderRadius: 2,
              bgcolor: order.paymentMethod === 'CASH' ? '#EDF7F0' : '#EEF5FC',
              border: '1px solid',
              borderColor: order.paymentMethod === 'CASH' ? '#BDE4C8' : '#C3DCFA',
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center" justifyContent="center">
              {order.paymentMethod === 'CASH' ? (
                <PaymentsRoundedIcon fontSize="small" color="success" />
              ) : (
                <QrCode2RoundedIcon fontSize="small" color="info" />
              )}
              <Typography variant="caption" sx={{ fontWeight: 700, letterSpacing: '0.04em' }}>
                PAID BY {order.paymentMethod}
              </Typography>
            </Stack>

            {order.paymentMethod === 'CASH' && order.cashReceived !== undefined && (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: 'block', textAlign: 'center', mt: 0.4 }}
              >
                Cash: {formatCurrency(order.cashReceived)} • Change: {formatCurrency(changeDue)}
              </Typography>
            )}
            {order.paymentMethod === 'UPI' && (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: 'block', textAlign: 'center', mt: 0.4 }}
              >
                UPI ID: {settings.upiId}
                {order.upiRef ? ` • Ref #${order.upiRef}` : ''}
              </Typography>
            )}
          </Box>

          {order.customerNote && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', textAlign: 'center', mt: 1.5 }}
            >
              Note: {order.customerNote}
            </Typography>
          )}

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'block', textAlign: 'center', mt: 2 }}
          >
            Quality Quantity Taste • Thank You! Visit Again
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions className="no-print" sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button onClick={onClose} color="inherit" fullWidth variant="outlined">
          Done
        </Button>
        <Button
          onClick={() => window.print()}
          variant="contained"
          startIcon={<PrintRoundedIcon />}
          fullWidth
        >
          Print Slip
        </Button>
      </DialogActions>
    </Dialog>
  );
}
