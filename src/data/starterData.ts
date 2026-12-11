import { BillOrder, CatalogItem, ShopSettings } from '../types/billing';

export const DEFAULT_SHOP_SETTINGS: ShopSettings = {
  shopName: 'BBF Burmese Food',
  shopTagline: 'Burmese & Asian Food • Quality Quantity Taste',
  upiId: 'bbfburmesefood@okaxis',
  primaryShareLabel: 'Shop Counter / Owner',
  secondaryShareLabel: 'Partner / Stock Reserve',
  primarySharePercent: 70,
};

export const STARTER_CATALOG: CatalogItem[] = [
  // STARTER
  { id: 'st-1', name: 'Banana Stem Soup', price: 50, category: 'Starter', parcelExtra: 10, popular: true },
  { id: 'st-2', name: 'Egg Banana Stem Soup', price: 60, category: 'Starter', parcelExtra: 10 },
  { id: 'st-3', name: 'Chicken Banana Stem Soup', price: 70, category: 'Starter', parcelExtra: 10 },
  { id: 'st-4', name: 'Egg Masala', price: 20, category: 'Starter' },
  { id: 'st-5', name: '2 Egg Masala (Parcel)', price: 50, category: 'Starter' },

  // BURMESE ATHO
  { id: 'at-1', name: 'Veg Atho', price: 110, category: 'Burmese Atho', parcelExtra: 10, popular: true },
  { id: 'at-2', name: 'Egg Atho', price: 120, category: 'Burmese Atho', parcelExtra: 10, popular: true },
  { id: 'at-3', name: 'Chicken Atho', price: 130, category: 'Burmese Atho', parcelExtra: 10, popular: true },
  { id: 'at-4', name: 'Veg Atho Fry', price: 130, category: 'Burmese Atho', parcelExtra: 10 },
  { id: 'at-5', name: 'Egg Atho Fry', price: 150, category: 'Burmese Atho', parcelExtra: 10 },
  { id: 'at-6', name: 'Chicken Atho Fry', price: 160, category: 'Burmese Atho', parcelExtra: 10, popular: true },
  { id: 'at-7', name: 'Mushroom Atho Fry', price: 150, category: 'Burmese Atho', parcelExtra: 10 },

  // BANGA
  { id: 'bg-1', name: 'Veg Banga', price: 100, category: 'Banga', parcelExtra: 10 },
  { id: 'bg-2', name: 'Egg Banga', price: 110, category: 'Banga', parcelExtra: 10 },
  { id: 'bg-3', name: 'Chicken Banga', price: 120, category: 'Banga', parcelExtra: 10 },

  // MOHINGA
  { id: 'mh-1', name: 'Veg Mohinga', price: 100, category: 'Mohinga', parcelExtra: 10 },
  { id: 'mh-2', name: 'Egg Mohinga', price: 110, category: 'Mohinga', parcelExtra: 10 },
  { id: 'mh-3', name: 'Chicken Mohinga', price: 120, category: 'Mohinga', parcelExtra: 10, popular: true },

  // MOMOS (6 Pcs)
  { id: 'mm-1', name: 'Veg Steam (6 Pcs)', price: 100, category: 'Momos (6 Pcs)', parcelExtra: 10, popular: true },
  { id: 'mm-2', name: 'Paneer Steam (6 Pcs)', price: 110, category: 'Momos (6 Pcs)', parcelExtra: 10 },
  { id: 'mm-3', name: 'Chicken Steam (6 Pcs)', price: 120, category: 'Momos (6 Pcs)', parcelExtra: 10, popular: true },
  { id: 'mm-4', name: 'Veg Fried (6 Pcs)', price: 110, category: 'Momos (6 Pcs)', parcelExtra: 10 },
  { id: 'mm-5', name: 'Paneer Fried (6 Pcs)', price: 120, category: 'Momos (6 Pcs)', parcelExtra: 10 },
  { id: 'mm-6', name: 'Chicken Fried (6 Pcs)', price: 130, category: 'Momos (6 Pcs)', parcelExtra: 10 },
  { id: 'mm-7', name: 'Veg Peri Peri (6 Pcs)', price: 120, category: 'Momos (6 Pcs)', parcelExtra: 10 },
  { id: 'mm-8', name: 'Paneer Peri Peri (6 Pcs)', price: 130, category: 'Momos (6 Pcs)', parcelExtra: 10 },
  { id: 'mm-9', name: 'Chicken Peri Peri (6 Pcs)', price: 140, category: 'Momos (6 Pcs)', parcelExtra: 10 },
  { id: 'mm-10', name: 'Veg Schezwan (6 Pcs)', price: 130, category: 'Momos (6 Pcs)', parcelExtra: 10 },
  { id: 'mm-11', name: 'Paneer Schezwan (6 Pcs)', price: 140, category: 'Momos (6 Pcs)', parcelExtra: 10 },
  { id: 'mm-12', name: 'Chicken Schezwan (6 Pcs)', price: 150, category: 'Momos (6 Pcs)', parcelExtra: 10 },

  // CHOWMEIN
  { id: 'cw-1', name: 'Veg Chowmein', price: 110, category: 'Chowmein', parcelExtra: 10 },
  { id: 'cw-2', name: 'Egg Chowmein', price: 120, category: 'Chowmein', parcelExtra: 10 },
  { id: 'cw-3', name: 'Chicken Chowmein', price: 130, category: 'Chowmein', parcelExtra: 10, popular: true },

  // FRENCH FRIES
  { id: 'ff-1', name: 'French Fries', price: 80, category: 'French Fries', parcelExtra: 10 },
  { id: 'ff-2', name: 'French Fries Peri Peri', price: 90, category: 'French Fries', parcelExtra: 10 },
  { id: 'ff-3', name: 'French Fries Loaded', price: 100, category: 'French Fries', parcelExtra: 10 },
];

export function createStarterOrders(): BillOrder[] {
  const now = Date.now();
  const minsAgo = (m: number) => new Date(now - m * 60_000).toISOString();

  return [
    {
      id: 'ord-bbf-1',
      tokenNumber: 1,
      createdAt: minsAgo(45),
      items: [
        { id: 'li-1', catalogId: 'at-1', name: 'Veg Atho', price: 110, quantity: 1, parcelExtra: 10 },
        { id: 'li-2', catalogId: 'st-1', name: 'Banana Stem Soup', price: 50, quantity: 1, parcelExtra: 10 },
      ],
      subtotal: 160,
      parcelFee: 0,
      discount: 0,
      total: 160,
      paymentMethod: 'CASH',
      orderType: 'DINE_IN',
      cashReceived: 200,
      tokenStatus: 'SERVED',
    },
    {
      id: 'ord-bbf-2',
      tokenNumber: 2,
      createdAt: minsAgo(28),
      items: [
        { id: 'li-3', catalogId: 'mm-3', name: 'Chicken Steam (6 Pcs)', price: 120, quantity: 2, parcelExtra: 10 },
        { id: 'li-4', catalogId: 'ff-2', name: 'French Fries Peri Peri', price: 90, quantity: 1, parcelExtra: 10 },
      ],
      subtotal: 330,
      parcelFee: 30,
      discount: 0,
      total: 360,
      paymentMethod: 'UPI',
      orderType: 'TAKEAWAY',
      upiRef: '4821',
      customerNote: 'Extra spicy chutney',
      tokenStatus: 'SERVED',
    },
    {
      id: 'ord-bbf-3',
      tokenNumber: 3,
      createdAt: minsAgo(11),
      items: [
        { id: 'li-5', catalogId: 'at-6', name: 'Chicken Atho Fry', price: 160, quantity: 1, parcelExtra: 10 },
        { id: 'li-6', catalogId: 'mh-3', name: 'Chicken Mohinga', price: 120, quantity: 1, parcelExtra: 10 },
      ],
      subtotal: 280,
      parcelFee: 0,
      discount: 10,
      total: 270,
      paymentMethod: 'UPI',
      orderType: 'DINE_IN',
      upiRef: '9104',
      tokenStatus: 'READY',
    },
    {
      id: 'ord-bbf-4',
      tokenNumber: 4,
      createdAt: minsAgo(3),
      items: [
        { id: 'li-7', catalogId: 'cw-3', name: 'Chicken Chowmein', price: 130, quantity: 1, parcelExtra: 10 },
        { id: 'li-8', catalogId: 'st-5', name: '2 Egg Masala (Parcel)', price: 50, quantity: 1 },
      ],
      subtotal: 180,
      parcelFee: 10,
      discount: 0,
      total: 190,
      paymentMethod: 'CASH',
      orderType: 'TAKEAWAY',
      cashReceived: 200,
      tokenStatus: 'PREPARING',
    },
  ];
}
