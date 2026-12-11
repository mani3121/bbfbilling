export type PaymentMethod = 'CASH' | 'UPI';

export type OrderType = 'DINE_IN' | 'TAKEAWAY';

export type TokenStatus = 'PREPARING' | 'READY' | 'SERVED';

export interface CatalogItem {
  id: string;
  name: string;
  price: number;
  category: string;
  unit?: string;
  popular?: boolean;
  parcelExtra?: number;
}

export interface BillLineItem {
  id: string;
  catalogId?: string;
  name: string;
  price: number;
  quantity: number;
  parcelExtra?: number;
}

export interface BillOrder {
  id: string;
  tokenNumber: number;
  createdAt: string;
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
  tokenStatus: TokenStatus;
}

export interface ShopSettings {
  shopName: string;
  shopTagline: string;
  upiId: string;
  primaryShareLabel: string;
  secondaryShareLabel: string;
  primarySharePercent: number;
}
