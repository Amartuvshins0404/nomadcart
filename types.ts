
export interface Product {
  id: string;
  sku: string; // Stock Keeping Unit
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  image: string;
  gallery?: string[]; // Multiple images
  rating: number;
  reviews: number;
  isNew?: boolean;
  isTrending?: boolean;
  isFeatured?: boolean;
  description: string;
  specs: Record<string, string>;
  stock: number;
  status: 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
}

export interface CartItem extends Product {
  quantity: number;
  selectedSize?: string;
}

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
}

export interface Order {
  id: string;
  customerName: string;
  total: number;
  status: OrderStatus;
  date: string;
  items: number;
}

export type AttributeType = 'TEXT' | 'NUMBER' | 'SELECT';

export interface AttributeDefinition {
  name: string;
  type: AttributeType;
  options?: string[]; // Only for SELECT type
}

export interface Category {
  id: string;
  name: string;
  parentId?: string | null; // For nested categories
  attributes: AttributeDefinition[]; // Typed attributes
  count: number;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalOrders: number;
  totalSpent: number;
  status: 'Active' | 'Inactive';
  avatar: string;
}

export interface UserAddress {
  id: string;
  label: string; // e.g. Home, Work
  address: string;
  district: string;
  phone: string;
}

// New Interface for Dynamic Grid Layout Logic
export type LayoutItemType = 'PRODUCT' | 'TITLE';

export interface LayoutItem {
  id: string;           // Unique ID for the slot
  type: LayoutItemType; // Type of slot
  productId?: string | null; // Content for products
  title?: string;       // Content for titles
  colSpan: number;      // 1 to 4
  rowSpan: number;      // 1 to 4
}

export type LayoutConfig = LayoutItem[];

export type ViewState = 'AUTH' | 'HOME' | 'PRODUCT_DETAIL' | 'CART' | 'CHECKOUT' | 'ADMIN' | 'PROFILE';

export type SortOption = 'relevance' | 'price_asc' | 'price_desc' | 'newest';

export interface FilterCriteria {
  category: string;
  sort: SortOption;
  minPrice: number;
  maxPrice: number;
  attributes: Record<string, string[]>; // Map attribute name to selected values
}

export const FORMAT_CURRENCY = (amount: number) => {
  return new Intl.NumberFormat('mn-MN', {
    style: 'currency',
    currency: 'MNT',
    minimumFractionDigits: 0,
  }).format(amount).replace('MNT', '₮');
};