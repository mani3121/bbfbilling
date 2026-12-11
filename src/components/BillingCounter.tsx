import { FormEvent, useMemo, useState } from 'react';
import {
  Autocomplete,
  Badge,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Divider,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  Switch,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ClearAllRoundedIcon from '@mui/icons-material/ClearAllRounded';
import ConfirmationNumberRoundedIcon from '@mui/icons-material/ConfirmationNumberRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import LocalOfferRoundedIcon from '@mui/icons-material/LocalOfferRounded';
import PaymentsRoundedIcon from '@mui/icons-material/PaymentsRounded';
import QrCode2RoundedIcon from '@mui/icons-material/QrCode2Rounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import RestaurantRoundedIcon from '@mui/icons-material/RestaurantRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import TakeoutDiningRoundedIcon from '@mui/icons-material/TakeoutDiningRounded';
import {
  BillLineItem,
  CatalogItem,
  OrderType,
  PaymentMethod,
  ShopSettings,
} from '../types/billing';
import { formatCurrency, formatToken } from '../utils/format';

export interface CheckoutPayload {
  items: BillLineItem[];
  subtotal: number;
  parcelFee: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  orderType: OrderType;
  cashReceived?: number;
  upiRef?: string;
  customerNote?: string;
}

interface BillingCounterProps {
  catalog: CatalogItem[];
  nextToken: number;
  settings: ShopSettings;
  onCompleteBill: (payload: CheckoutPayload) => void;
}

export function BillingCounter({
  catalog,
  nextToken,
  settings,
  onCompleteBill,
}: BillingCounterProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Menu-only quick billing input
  const [selectedMenuItem, setSelectedMenuItem] = useState<CatalogItem | null>(null);
  const [quickQty, setQuickQty] = useState('1');

  // Active bill state
  const [cart, setCart] = useState<BillLineItem[]>([]);
  const [orderType, setOrderType] = useState<OrderType>('TAKEAWAY');
  const [applyParcelFee, setApplyParcelFee] = useState<boolean>(true);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [discountText, setDiscountText] = useState('');
  const [cashReceivedText, setCashReceivedText] = useState('');
  const [upiRef, setUpiRef] = useState('');
  const [customerNote, setCustomerNote] = useState('');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(catalog.map((c) => c.category)));
    return ['All', ...unique];
  }, [catalog]);

  const filteredCatalog = useMemo(() => {
    const query = search.trim().toLowerCase();
    return catalog.filter((item) => {
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [catalog, search, selectedCategory]);

  const cartQtyByCatalogId = useMemo(() => {
    const map = new Map<string, number>();
    for (const line of cart) {
      if (line.catalogId) {
        map.set(line.catalogId, (map.get(line.catalogId) ?? 0) + line.quantity);
      }
    }
    return map;
  }, [cart]);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const rawParcelFee = useMemo(
    () =>
      cart.reduce((sum, item) => sum + (item.parcelExtra ?? 0) * item.quantity, 0),
    [cart]
  );

  const parcelFee = orderType === 'TAKEAWAY' && applyParcelFee ? rawParcelFee : 0;

  const parsedDiscount = Math.max(0, Number(discountText) || 0);
  const effectiveDiscount = Math.min(subtotal + parcelFee, parsedDiscount);
  const grandTotal = Math.max(0, subtotal + parcelFee - effectiveDiscount);

  const parsedCashReceived = cashReceivedText.trim() === '' ? undefined : Number(cashReceivedText);
  const changeDue =
    paymentMethod === 'CASH' &&
    parsedCashReceived !== undefined &&
    !Number.isNaN(parsedCashReceived)
      ? Math.max(0, parsedCashReceived - grandTotal)
      : 0;

  const isCashShort =
    paymentMethod === 'CASH' &&
    parsedCashReceived !== undefined &&
    !Number.isNaN(parsedCashReceived) &&
    parsedCashReceived < grandTotal;

  const addCatalogItemToCart = (item: CatalogItem, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((line) => line.catalogId === item.id);
      if (existing) {
        return prev.map((line) =>
          line.id === existing.id ? { ...line, quantity: line.quantity + qty } : line
        );
      }
      return [
        ...prev,
        {
          id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          catalogId: item.id,
          name: item.name,
          price: item.price,
          quantity: qty,
          parcelExtra: item.parcelExtra,
        },
      ];
    });
  };

  const handleQuickAddMenuItem = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedMenuItem) return;
    const qty = Math.max(1, Math.floor(Number(quickQty) || 1));
    addCatalogItemToCart(selectedMenuItem, qty);
    setSelectedMenuItem(null);
    setQuickQty('1');
  };

  const updateLineQuantity = (lineId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((line) =>
          line.id === lineId ? { ...line, quantity: line.quantity + delta } : line
        )
        .filter((line) => line.quantity > 0)
    );
  };

  const removeLine = (lineId: string) => {
    setCart((prev) => prev.filter((line) => line.id !== lineId));
  };

  const resetCart = () => {
    setCart([]);
    setDiscountText('');
    setCashReceivedText('');
    setUpiRef('');
    setCustomerNote('');
  };

  const handleCheckout = () => {
    if (cart.length === 0 || isCashShort) return;

    onCompleteBill({
      items: cart,
      subtotal,
      parcelFee,
      discount: effectiveDiscount,
      total: grandTotal,
      paymentMethod,
      orderType,
      cashReceived:
        paymentMethod === 'CASH'
          ? parsedCashReceived !== undefined && !Number.isNaN(parsedCashReceived)
            ? parsedCashReceived
            : grandTotal
          : undefined,
      upiRef: paymentMethod === 'UPI' && upiRef.trim() ? upiRef.trim() : undefined,
      customerNote: customerNote.trim() || undefined,
    });

    resetCart();
  };

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1.45fr) minmax(360px, 1fr)' },
        gap: 3,
        alignItems: 'start',
      }}
    >
      {/* Left Column: Menu Quick Billing Input + BBF Menu Grid */}
      <Stack spacing={2.5}>
        {/* Menu-Strict Quick Billing Input Bar */}
        <Card sx={{ borderRadius: 4 }}>
          <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{ mb: 1.5 }}
            >
              <Typography variant="subtitle1" color="primary.dark">
                Quick Billing Input
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Select any BBF menu item &amp; quantity to add to bill
              </Typography>
            </Stack>

            <Box
              component="form"
              onSubmit={handleQuickAddMenuItem}
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'minmax(220px, 1fr) 96px auto',
                },
                gap: 1.25,
                alignItems: 'center',
              }}
            >
              <Autocomplete
                options={catalog}
                groupBy={(option) => option.category}
                value={selectedMenuItem}
                onChange={(_, val) => setSelectedMenuItem(val)}
                getOptionLabel={(option) =>
                  `${option.name} (${formatCurrency(option.price)})`
                }
                isOptionEqualToValue={(option, value) => option.id === value.id}
                size="small"
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Select Menu Item"
                    placeholder="Type Veg Atho, Chicken Steam, Mohinga..."
                  />
                )}
              />
              <TextField
                label="Qty"
                type="number"
                inputProps={{ min: 1 }}
                value={quickQty}
                onChange={(e) => setQuickQty(e.target.value)}
                size="small"
                fullWidth
              />
              <Button
                type="submit"
                variant="contained"
                startIcon={<AddRoundedIcon />}
                disabled={!selectedMenuItem}
                sx={{ whiteSpace: 'nowrap', height: 40 }}
              >
                Add to Bill
              </Button>
            </Box>
          </CardContent>
        </Card>

        {/* Catalog Search & Category Filter */}
        <Card sx={{ borderRadius: 4 }}>
          <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              alignItems={{ sm: 'center' }}
              justifyContent="space-between"
              sx={{ mb: 2 }}
            >
              <Box>
                <Typography variant="h6" color="primary.dark">
                  BBF Burmese &amp; Asian Menu
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Tap any item to add • Parcel items add ₹10 packing when Parcel is active
                </Typography>
              </Box>
              <TextField
                size="small"
                placeholder="Search athō, momos, soup..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ width: { xs: '100%', sm: 245 } }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Stack>

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
              {categories.map((cat) => {
                const selected = selectedCategory === cat;
                return (
                  <Chip
                    key={cat}
                    label={cat}
                    clickable
                    onClick={() => setSelectedCategory(cat)}
                    color={selected ? 'primary' : 'default'}
                    variant={selected ? 'filled' : 'outlined'}
                    sx={{
                      bgcolor: selected ? 'primary.main' : '#FFFFFF',
                      borderColor: selected ? 'primary.main' : '#D9D1BE',
                    }}
                  />
                );
              })}
            </Stack>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'repeat(2, minmax(0, 1fr))',
                  sm: 'repeat(3, minmax(0, 1fr))',
                  md: 'repeat(4, minmax(0, 1fr))',
                },
                gap: 1.5,
              }}
            >
              {filteredCatalog.map((item) => {
                const inCartQty = cartQtyByCatalogId.get(item.id) ?? 0;
                return (
                  <Card
                    key={item.id}
                    sx={{
                      borderRadius: 3,
                      borderWidth: inCartQty > 0 ? 2 : 1,
                      borderColor: inCartQty > 0 ? 'secondary.main' : 'divider',
                      bgcolor: inCartQty > 0 ? '#FCF8EC' : '#FFFFFF',
                      transition: 'transform 0.14s ease, box-shadow 0.14s ease',
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        borderColor: 'secondary.main',
                        boxShadow: '0 6px 16px rgba(14, 77, 100, 0.10)',
                      },
                    }}
                  >
                    <CardActionArea
                      onClick={() => addCatalogItemToCart(item)}
                      sx={{
                        p: 1.65,
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'stretch',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="flex-start"
                        spacing={1}
                      >
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ fontWeight: 700, fontSize: '0.68rem' }}
                        >
                          {item.category}
                        </Typography>
                        {inCartQty > 0 && (
                          <Badge
                            badgeContent={inCartQty}
                            color="primary"
                            sx={{ mr: 0.75, mt: 0.5 }}
                          />
                        )}
                      </Stack>

                      <Box sx={{ my: 1 }}>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 700,
                            lineHeight: 1.25,
                            minHeight: 34,
                          }}
                        >
                          {item.name}
                        </Typography>
                        {item.parcelExtra ? (
                          <Typography
                            variant="caption"
                            sx={{ color: 'secondary.dark', fontSize: '0.66rem', fontWeight: 600 }}
                          >
                            Parcel +₹{item.parcelExtra}
                          </Typography>
                        ) : null}
                      </Box>

                      <Stack direction="row" alignItems="center" justifyContent="space-between">
                        <Typography variant="subtitle1" color="primary.main" sx={{ fontWeight: 800 }}>
                          {formatCurrency(item.price)}
                        </Typography>
                        <Box
                          sx={{
                            width: 28,
                            height: 28,
                            borderRadius: '50%',
                            bgcolor: inCartQty > 0 ? 'primary.main' : '#EAF2F5',
                            color: inCartQty > 0 ? '#FFFFFF' : 'primary.main',
                            border: '1px solid',
                            borderColor: inCartQty > 0 ? 'primary.main' : '#C9DCE3',
                            display: 'grid',
                            placeItems: 'center',
                          }}
                        >
                          <AddRoundedIcon sx={{ fontSize: 18 }} />
                        </Box>
                      </Stack>
                    </CardActionArea>
                  </Card>
                );
              })}

              {filteredCatalog.length === 0 && (
                <Box sx={{ gridColumn: '1 / -1', py: 4, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    No menu items match &ldquo;{search}&rdquo;. Try clearing the search or select an item in Quick Billing Input above.
                  </Typography>
                </Box>
              )}
            </Box>
          </CardContent>
        </Card>
      </Stack>

      {/* Right Column: Current Bill & Payment Panel */}
      <Card
        sx={{
          borderRadius: 4,
          position: { lg: 'sticky' },
          top: { lg: 144 },
          borderColor: '#D6CEB8',
          boxShadow: '0 10px 30px rgba(9, 53, 69, 0.08)',
        }}
      >
        <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
          {/* Token Header */}
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={1}
            sx={{ mb: 2 }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip
                icon={<ConfirmationNumberRoundedIcon fontSize="small" />}
                label={`Token ${formatToken(nextToken)}`}
                color="primary"
                sx={{ fontWeight: 800, px: 0.5 }}
              />
              <Typography variant="caption" color="text.secondary">
                {cart.reduce((sum, i) => sum + i.quantity, 0)} items
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center">
              <ToggleButtonGroup
                value={orderType}
                exclusive
                size="small"
                onChange={(_, val: OrderType | null) => val && setOrderType(val)}
                sx={{ '& .MuiToggleButton-root': { px: 1.25, py: 0.5, fontSize: '0.75rem' } }}
              >
                <ToggleButton value="TAKEAWAY">
                  <TakeoutDiningRoundedIcon sx={{ fontSize: 16, mr: 0.5 }} />
                  Parcel
                </ToggleButton>
                <ToggleButton value="DINE_IN">
                  <RestaurantRoundedIcon sx={{ fontSize: 16, mr: 0.5 }} />
                  Dine-In
                </ToggleButton>
              </ToggleButtonGroup>

              {cart.length > 0 && (
                <Tooltip title="Clear current bill">
                  <IconButton size="small" color="error" onClick={resetCart}>
                    <ClearAllRoundedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
            </Stack>
          </Stack>

          {/* Bill Line Items */}
          <Paper
            variant="outlined"
            sx={{
              borderRadius: 3,
              bgcolor: '#F8F6EF',
              minHeight: 190,
              maxHeight: 270,
              overflowY: 'auto',
              p: 1.5,
              mb: 1.75,
            }}
          >
            {cart.length === 0 ? (
              <Stack
                alignItems="center"
                justifyContent="center"
                spacing={1}
                sx={{ height: 160, textAlign: 'center', color: 'text.secondary' }}
              >
                <ReceiptLongRoundedIcon sx={{ fontSize: 34, opacity: 0.45 }} />
                <Typography variant="body2" fontWeight={700}>
                  Bill is empty
                </Typography>
                <Typography variant="caption">
                  Tap BBF menu items or enter a custom item for Token {formatToken(nextToken)}
                </Typography>
              </Stack>
            ) : (
              <Stack spacing={1.25} divider={<Divider />}>
                {cart.map((line) => (
                  <Box
                    key={line.id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1,
                    }}
                  >
                    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                      <Typography variant="body2" fontWeight={700} noWrap>
                        {line.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatCurrency(line.price)} each
                        {orderType === 'TAKEAWAY' && applyParcelFee && line.parcelExtra
                          ? ` (+₹${line.parcelExtra} parcel)`
                          : ''}
                      </Typography>
                    </Box>

                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <IconButton
                        size="small"
                        onClick={() => updateLineQuantity(line.id, -1)}
                        sx={{ bgcolor: '#FFFFFF', border: '1px solid #DDD6C3', width: 26, height: 26 }}
                      >
                        <RemoveRoundedIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                      <Typography
                        variant="body2"
                        fontWeight={700}
                        sx={{ minWidth: 24, textAlign: 'center' }}
                      >
                        {line.quantity}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => updateLineQuantity(line.id, 1)}
                        sx={{ bgcolor: '#FFFFFF', border: '1px solid #DDD6C3', width: 26, height: 26 }}
                      >
                        <AddRoundedIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Stack>

                    <Typography
                      variant="body2"
                      fontWeight={700}
                      sx={{ minWidth: 64, textAlign: 'right' }}
                    >
                      {formatCurrency(line.price * line.quantity)}
                    </Typography>

                    <IconButton
                      size="small"
                      onClick={() => removeLine(line.id)}
                      sx={{ color: 'text.secondary' }}
                    >
                      <DeleteOutlineRoundedIcon fontSize="small" />
                    </IconButton>
                  </Box>
                ))}
              </Stack>
            )}
          </Paper>

          {/* Parcel Fee Toggle when Parcel is selected */}
          {orderType === 'TAKEAWAY' && rawParcelFee > 0 && (
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{
                px: 1.5,
                py: 0.75,
                mb: 1.75,
                borderRadius: 2.5,
                bgcolor: '#FCF6E6',
                border: '1px solid #E8D59C',
              }}
            >
              <Typography variant="caption" fontWeight={700} color="secondary.dark">
                Parcel Packing (₹10 extra/item)
              </Typography>
              <Stack direction="row" spacing={0.5} alignItems="center">
                <Typography variant="caption" fontWeight={800}>
                  {applyParcelFee ? `+${formatCurrency(rawParcelFee)}` : 'Off'}
                </Typography>
                <Switch
                  size="small"
                  checked={applyParcelFee}
                  onChange={(e) => setApplyParcelFee(e.target.checked)}
                />
              </Stack>
            </Stack>
          )}

          {/* Discount & Note */}
          <Stack direction="row" spacing={1.25} sx={{ mb: 2 }}>
            <TextField
              label="Discount"
              type="number"
              size="small"
              value={discountText}
              onChange={(e) => setDiscountText(e.target.value)}
              inputProps={{ min: 0 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LocalOfferRoundedIcon sx={{ fontSize: 16 }} />
                  </InputAdornment>
                ),
              }}
              sx={{ width: 130 }}
            />
            <TextField
              label="Order Note (optional)"
              placeholder="Less spicy, extra chutney..."
              size="small"
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              fullWidth
            />
          </Stack>

          {/* Totals */}
          <Box
            sx={{
              p: 1.75,
              borderRadius: 3,
              bgcolor: '#EDF3F5',
              border: '1px solid #D3E1E6',
              mb: 2,
            }}
          >
            <Stack spacing={0.5}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">
                  Items Subtotal
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {formatCurrency(subtotal)}
                </Typography>
              </Box>
              {parcelFee > 0 && (
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="secondary.dark">
                    Parcel Charge
                  </Typography>
                  <Typography variant="body2" fontWeight={600} color="secondary.dark">
                    +{formatCurrency(parcelFee)}
                  </Typography>
                </Box>
              )}
              {effectiveDiscount > 0 && (
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="success.main">
                    Discount
                  </Typography>
                  <Typography variant="body2" fontWeight={600} color="success.main">
                    -{formatCurrency(effectiveDiscount)}
                  </Typography>
                </Box>
              )}
              <Divider sx={{ my: 0.5 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="subtitle1" fontWeight={700}>
                  Grand Total
                </Typography>
                <Typography variant="h5" color="primary.main" fontWeight={800}>
                  {formatCurrency(grandTotal)}
                </Typography>
              </Box>
            </Stack>
          </Box>

          {/* Payment Method: Cash vs UPI */}
          <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ display: 'block', mb: 1 }}>
            PAYMENT MODE
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 1.25,
              mb: 1.75,
            }}
          >
            <Paper
              variant="outlined"
              onClick={() => setPaymentMethod('CASH')}
              sx={{
                p: 1.5,
                borderRadius: 3,
                cursor: 'pointer',
                borderWidth: 2,
                borderColor: paymentMethod === 'CASH' ? 'success.main' : 'divider',
                bgcolor: paymentMethod === 'CASH' ? '#EEF9F1' : '#FFFFFF',
                transition: 'all 0.15s ease',
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <PaymentsRoundedIcon color={paymentMethod === 'CASH' ? 'success' : 'action'} />
                <Box>
                  <Typography variant="subtitle2" fontWeight={700}>
                    Cash
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Counter cash
                  </Typography>
                </Box>
              </Stack>
            </Paper>

            <Paper
              variant="outlined"
              onClick={() => setPaymentMethod('UPI')}
              sx={{
                p: 1.5,
                borderRadius: 3,
                cursor: 'pointer',
                borderWidth: 2,
                borderColor: paymentMethod === 'UPI' ? 'info.main' : 'divider',
                bgcolor: paymentMethod === 'UPI' ? '#EEF5FC' : '#FFFFFF',
                transition: 'all 0.15s ease',
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <QrCode2RoundedIcon color={paymentMethod === 'UPI' ? 'info' : 'action'} />
                <Box>
                  <Typography variant="subtitle2" fontWeight={700}>
                    UPI
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    GPay / PhonePe
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Box>

          {/* Conditional Payment Details */}
          {paymentMethod === 'CASH' ? (
            <Box
              sx={{
                p: 1.5,
                borderRadius: 3,
                bgcolor: '#F8F6EF',
                border: '1px solid',
                borderColor: isCashShort ? 'error.main' : 'divider',
                mb: 2,
              }}
            >
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 1.25 }}>
                <Chip
                  size="small"
                  label="Exact"
                  clickable
                  onClick={() => setCashReceivedText(grandTotal > 0 ? String(grandTotal) : '')}
                />
                {[100, 200, 500].map((amt) => (
                  <Chip
                    key={amt}
                    size="small"
                    label={`₹${amt}`}
                    clickable
                    onClick={() => setCashReceivedText(String(amt))}
                  />
                ))}
              </Stack>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <TextField
                  label="Cash Received"
                  type="number"
                  size="small"
                  value={cashReceivedText}
                  onChange={(e) => setCashReceivedText(e.target.value)}
                  placeholder={String(grandTotal)}
                  InputProps={{
                    startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                  }}
                  error={isCashShort}
                  helperText={isCashShort ? 'Less than bill total' : undefined}
                  sx={{ flex: 1 }}
                />
                <Box sx={{ textAlign: 'right', minWidth: 100 }}>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Change Return
                  </Typography>
                  <Typography variant="subtitle1" fontWeight={800} color="success.main">
                    {formatCurrency(changeDue)}
                  </Typography>
                </Box>
              </Stack>
            </Box>
          ) : (
            <Box
              sx={{
                p: 1.5,
                borderRadius: 3,
                bgcolor: '#F3F8FC',
                border: '1px solid #C8DFEF',
                mb: 2,
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                Collect via UPI ID: <strong>{settings.upiId}</strong>
              </Typography>
              <TextField
                label="UPI Ref / Last 4 Digits (optional)"
                placeholder="e.g. 4821"
                size="small"
                value={upiRef}
                onChange={(e) => setUpiRef(e.target.value)}
                fullWidth
              />
            </Box>
          )}

          <Button
            variant="contained"
            size="large"
            fullWidth
            disabled={cart.length === 0 || isCashShort}
            onClick={handleCheckout}
            sx={{ py: 1.4, fontSize: '0.98rem' }}
          >
            Complete Bill &amp; Issue Token {formatToken(nextToken)}
            {grandTotal > 0 ? ` • ${formatCurrency(grandTotal)}` : ''}
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
}
