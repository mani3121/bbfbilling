import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Container,
  CssBaseline,
  Snackbar,
  ThemeProvider,
} from '@mui/material';
import { BillingCounter, CheckoutPayload } from './components/BillingCounter';
import { DailyShareView } from './components/DailyShareView';
import { ReceiptDialog } from './components/ReceiptDialog';
import { ShopSettingsDialog } from './components/ShopSettingsDialog';
import { TokenBoard } from './components/TokenBoard';
import { AppTab, TopAppBar } from './components/TopAppBar';
import {
  createStarterOrders,
  DEFAULT_SHOP_SETTINGS,
  STARTER_CATALOG,
} from './data/starterData';
import { appTheme } from './theme';
import {
  BillOrder,
  ShopSettings,
  TokenStatus,
} from './types/billing';
import { formatCurrency, formatToken, isSameLocalDay } from './utils/format';

const STORAGE_KEYS = {
  orders: 'bbfbilling_orders_v3',
  nextToken: 'bbfbilling_next_token_v3',
  settings: 'bbfbilling_settings_v3',
};

function loadFromStorage<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback();
    return JSON.parse(raw) as T;
  } catch {
    return fallback();
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('billing');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState<BillOrder | null>(null);
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);

  const [settings, setSettings] = useState<ShopSettings>(() =>
    loadFromStorage(STORAGE_KEYS.settings, () => DEFAULT_SHOP_SETTINGS)
  );

  const [orders, setOrders] = useState<BillOrder[]>(() => {
    const saved = loadFromStorage<BillOrder[]>(STORAGE_KEYS.orders, createStarterOrders);
    // Keep only orders from today so token numbers & daily share reflect today
    return saved.filter((o) => isSameLocalDay(o.createdAt));
  });

  const [nextToken, setNextToken] = useState<number>(() => {
    const savedOrders = loadFromStorage<BillOrder[]>(STORAGE_KEYS.orders, createStarterOrders);
    const todayOrders = savedOrders.filter((o) => isSameLocalDay(o.createdAt));
    if (savedOrders.length > 0 && todayOrders.length === 0) {
      return 1;
    }
    const savedToken = loadFromStorage<number>(STORAGE_KEYS.nextToken, () => 5);
    const maxTodayToken = todayOrders.reduce((max, o) => Math.max(max, o.tokenNumber), 0);
    return Math.max(1, savedToken, maxTodayToken + 1);
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.nextToken, JSON.stringify(nextToken));
  }, [nextToken]);

  const todayTotal = useMemo(
    () => orders.reduce((sum, order) => sum + order.total, 0),
    [orders]
  );

  const activeTokensCount = useMemo(
    () => orders.filter((o) => o.tokenStatus !== 'SERVED').length,
    [orders]
  );

  const handleCompleteBill = (payload: CheckoutPayload) => {
    const newOrder: BillOrder = {
      id: `ord-${Date.now()}`,
      tokenNumber: nextToken,
      createdAt: new Date().toISOString(),
      items: payload.items,
      subtotal: payload.subtotal,
      parcelFee: payload.parcelFee,
      discount: payload.discount,
      total: payload.total,
      paymentMethod: payload.paymentMethod,
      orderType: payload.orderType,
      cashReceived: payload.cashReceived,
      upiRef: payload.upiRef,
      customerNote: payload.customerNote,
      tokenStatus: 'PREPARING',
    };

    setOrders((prev) => [newOrder, ...prev]);
    setNextToken((prev) => prev + 1);
    setReceiptOrder(newOrder);
    setSnackbarMessage(
      `Token ${formatToken(newOrder.tokenNumber)} billed (${formatCurrency(newOrder.total)} via ${newOrder.paymentMethod})`
    );
  };

  const handleUpdateTokenStatus = (orderId: string, status: TokenStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, tokenStatus: status } : order
      )
    );
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    setSnackbarMessage('Bill removed from today’s collection.');
  };

  const handleResetDay = () => {
    setOrders([]);
    setNextToken(1);
    setSnackbarMessage('Day reset — next order token starts at #001.');
  };

  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <TopAppBar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          settings={settings}
          nextToken={nextToken}
          todayTotal={todayTotal}
          activeTokensCount={activeTokensCount}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <Container
          maxWidth="xl"
          sx={{
            maxWidth: '1400px !important',
            py: { xs: 2.5, sm: 3.5 },
            px: { xs: 2, sm: 3 },
            flexGrow: 1,
          }}
        >
          {activeTab === 'billing' && (
            <BillingCounter
              catalog={STARTER_CATALOG}
              nextToken={nextToken}
              settings={settings}
              onCompleteBill={handleCompleteBill}
            />
          )}

          {activeTab === 'tokens' && (
            <TokenBoard
              orders={orders}
              onUpdateStatus={handleUpdateTokenStatus}
              onViewReceipt={setReceiptOrder}
            />
          )}

          {activeTab === 'daily' && (
            <DailyShareView
              orders={orders}
              settings={settings}
              onUpdateSharePercent={(percent) =>
                setSettings((prev) => ({ ...prev, primarySharePercent: percent }))
              }
              onViewReceipt={setReceiptOrder}
              onDeleteOrder={handleDeleteOrder}
              onResetDay={handleResetDay}
              onNotify={(msg) => setSnackbarMessage(msg)}
            />
          )}
        </Container>
      </Box>

      <ReceiptDialog
        order={receiptOrder}
        settings={settings}
        onClose={() => setReceiptOrder(null)}
      />

      <ShopSettingsDialog
        open={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onSave={(updated) => {
          setSettings(updated);
          setSnackbarMessage('Shop settings updated');
        }}
      />

      <Snackbar
        open={Boolean(snackbarMessage)}
        autoHideDuration={3200}
        onClose={() => setSnackbarMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbarMessage(null)}
          severity="success"
          variant="filled"
          sx={{ borderRadius: 3 }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}
