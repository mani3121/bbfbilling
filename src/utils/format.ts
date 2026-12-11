import { BillOrder, ShopSettings } from '../types/billing';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function formatToken(tokenNumber: number): string {
  return `#${String(tokenNumber).padStart(3, '0')}`;
}

export function formatTime(isoDate: string): string {
  return new Date(isoDate).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDateHeading(date: Date = new Date()): string {
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function isSameLocalDay(isoDate: string, target: Date = new Date()): boolean {
  const d = new Date(isoDate);
  return (
    d.getFullYear() === target.getFullYear() &&
    d.getMonth() === target.getMonth() &&
    d.getDate() === target.getDate()
  );
}

export function computeDailyMetrics(orders: BillOrder[]) {
  const totalSales = orders.reduce((sum, order) => sum + order.total, 0);
  const cashOrders = orders.filter((o) => o.paymentMethod === 'CASH');
  const upiOrders = orders.filter((o) => o.paymentMethod === 'UPI');
  const cashTotal = cashOrders.reduce((sum, o) => sum + o.total, 0);
  const upiTotal = upiOrders.reduce((sum, o) => sum + o.total, 0);

  const cashPercent = totalSales > 0 ? Math.round((cashTotal / totalSales) * 100) : 0;
  const upiPercent = totalSales > 0 ? 100 - cashPercent : 0;

  return {
    orderCount: orders.length,
    totalSales,
    cashCount: cashOrders.length,
    upiCount: upiOrders.length,
    cashTotal,
    upiTotal,
    cashPercent,
    upiPercent,
  };
}

export function buildDailyShareReport(orders: BillOrder[], settings: ShopSettings): string {
  const metrics = computeDailyMetrics(orders);
  const primaryAmount = (metrics.totalSales * settings.primarySharePercent) / 100;
  const secondaryAmount = metrics.totalSales - primaryAmount;
  const sortedTokens = orders.map((o) => o.tokenNumber).sort((a, b) => a - b);
  const tokenRange =
    sortedTokens.length > 0
      ? `${formatToken(sortedTokens[0])} - ${formatToken(sortedTokens[sortedTokens.length - 1])}`
      : 'None';

  return [
    `*${settings.shopName} — Daily Share Report*`,
    `Date: ${formatDateHeading()}`,
    `Tokens Issued: ${metrics.orderCount} (${tokenRange})`,
    `--------------------------------`,
    `Total Sales: ${formatCurrency(metrics.totalSales)}`,
    `Cash (${metrics.cashCount} bills): ${formatCurrency(metrics.cashTotal)} (${metrics.cashPercent}%)`,
    `UPI (${metrics.upiCount} bills): ${formatCurrency(metrics.upiTotal)} (${metrics.upiPercent}%)`,
    `--------------------------------`,
    `Daily Share Split:`,
    `• ${settings.primaryShareLabel} (${settings.primarySharePercent}%): ${formatCurrency(primaryAmount)}`,
    `• ${settings.secondaryShareLabel} (${100 - settings.primarySharePercent}%): ${formatCurrency(secondaryAmount)}`,
  ].join('\n');
}

export function downloadOrdersCsv(orders: BillOrder[], settings: ShopSettings): void {
  const header = [
    'Token',
    'Time',
    'Type',
    'Items',
    'Subtotal',
    'Parcel Fee',
    'Discount',
    'Total',
    'Payment',
    'UPI Ref / Note',
  ];
  const rows = orders.map((o) => [
    formatToken(o.tokenNumber),
    formatTime(o.createdAt),
    o.orderType === 'DINE_IN' ? 'Dine-In' : 'Parcel',
    `"${o.items.map((i) => `${i.name} x${i.quantity}`).join('; ').replace(/"/g, '""')}"`,
    o.subtotal.toString(),
    (o.parcelFee ?? 0).toString(),
    o.discount.toString(),
    o.total.toString(),
    o.paymentMethod,
    `"${(o.upiRef || o.customerNote || '').replace(/"/g, '""')}"`,
  ]);

  const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = settings.shopName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.href = url;
  link.setAttribute('download', `${slug}-daily-bills-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
