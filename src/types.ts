export interface User {
  id: number;
  email: string;
  role: 'ceo' | 'admin' | 'manager';
  shop_id: number | null;
  shop_name?: string;
  profile_photo?: string;
  name?: string;
  phone?: string;
  username?: string;
  parent_id?: number;
  status?: 'active' | 'disabled';
  rssp_name?: string;
  supervisor_name?: string;
}

export interface Product {
  id: number;
  shop_id: number;
  brand: string;
  name: string;
  wholesale_price: number;
  retail_price: number;
  stock: number;
  agent_stock: number;
  rfo_stock: number;
  settled_stock: number;
  settled_agent_stock: number;
  settled_rfo_stock: number;
}

export interface Sale {
  id: number;
  shop_id: number;
  product_id: number;
  product_name: string;
  quantity: number;
  total_amount: number;
  profit: number;
  date: string;
  is_credit: boolean;
  customer_name?: string;
  sale_source: 'total' | 'agent' | 'rfo';
}

export interface ShopStats {
  id: number;
  name: string;
  location: string;
  stockValue: number;
  totalSales: number;
  totalProfit: number;
  outstandingDues: number;
}

export interface AdminDashboardData {
  totalStockValue: number;
  totalDues: number;
  totalProfit: number;
  shopStats: ShopStats[];
}
