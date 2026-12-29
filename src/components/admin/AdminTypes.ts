export interface AdminUser {
  id: number;
  phone: string;
  full_name: string;
  role: "super_admin" | "warehouse" | "order_operator" | "accountant" | string;
}

export interface DashboardData {
  admin: AdminUser;
  kpi: {
    total_revenue: string;
    today_revenue: string;
    pending_orders: number;
    total_orders: number;
    avg_order_value: string;
    active_products: number;
    total_variants: number;
    total_customers: number;
  };
  categoryShare: Array<{ category_name: string; total_units: number }>;
  lowStockAlerts: Array<{
    product_id: number;
    title_fa: string;
    variant_id: number;
    variant_sku: string;
    label_fa: string;
    stock: number;
    low_stock_threshold: number;
  }>;
  expiryAlerts: Array<{
    id: number;
    sku: string;
    title_fa: string;
    expiry_date: string;
    is_amazing: boolean;
    days_left: number;
  }>;
  affiliateSummary: {
    active_affiliates: number;
    affiliate_sales: string;
    affiliate_commissions: string;
  };
  recentOrders: AdminOrder[];
  botLogs: BotLogItem[];
}

export interface AdminVariantItem {
  variant_id: number;
  product_id: number;
  variant_sku: string;
  label_fa: string;
  price: string;
  compare_at_price: string | null;
  wholesale_price: string | null;
  wholesale_min_qty: number;
  stock: number;
  sku: string;
  slug: string;
  title_fa: string;
  title_tr: string | null;
  title_en: string | null;
  brand: string | null;
  emoji_visual: string;
  is_amazing: boolean;
  express_tabriz?: boolean;
  tabriz_express_note?: string | null;
  expiry_date: string | null;
  description_fa: string | null;
  category_fa: string | null;
}

export interface AdminBrand {
  id: number;
  slug: string;
  name_fa: string;
  logo_url: string;
  website_url: string;
  description_fa: string;
  is_featured: boolean;
  sort_order: number;
}

export interface AdminOrderItem {
  id: number;
  order_id: number;
  title_fa: string;
  variant_label: string;
  sku: string;
  qty: number;
  unit_price: string;
  line_total: string;
}

export interface AdminOrder {
  id: number;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  city: string;
  address: string;
  postal_code: string | null;
  status: string;
  payment_method: string;
  payment_status: string;
  payment_ref: string | null;
  delivery_method: string;
  tracking_code: string | null;
  subtotal: string;
  discount_amount: string;
  shipping_cost: string;
  total_amount: string;
  coupon_code: string | null;
  affiliate_code: string | null;
  note: string | null;
  created_at: string;
  items?: AdminOrderItem[];
}

export interface AdminCustomer {
  id: number;
  phone: string;
  full_name: string | null;
  city: string | null;
  customer_tier: string;
  tier_discount_percent: number;
  created_at: string;
  orders_count: number;
  total_spent: string;
}

export interface AdminStaff {
  id: number;
  phone: string;
  full_name: string | null;
  email: string | null;
  role: string;
  is_active: boolean;
  created_at: string;
}

export interface AdminAffiliate {
  id: number;
  full_name: string;
  phone: string;
  referral_code: string;
  commission_percent: number;
  clicks_count: number;
  orders_count: number;
  total_sales: string;
  total_commission: string;
  paid_commission: string;
  bank_card: string | null;
  status: string;
  created_at: string;
}

export interface AdminCoupon {
  id: number;
  code: string;
  title_fa: string;
  discount_type: string;
  discount_value: string;
  min_order_amount: string;
  allowed_tier: string | null;
  usage_limit: number;
  used_count: number;
  is_active: boolean;
}

export interface QrItem {
  id: number;
  title: string;
  target_url: string;
  entity_type: string;
  entity_slug: string | null;
  created_at: string;
}

export interface BotLogItem {
  id: number;
  channel: string;
  event_type: string;
  message: string;
  status: string;
  response_text: string | null;
  created_at: string;
}

export const ROLE_LABELS: Record<string, { label: string; color: string }> = {
  super_admin: { label: "مدیر کل سیستم", color: "bg-brand-primary/15 text-brand-primary" },
  warehouse: { label: "مسئول انبار و قیمت", color: "bg-emerald-50 text-emerald-700" },
  order_operator: { label: "اپراتور سفارش و ارسال", color: "bg-blue-50 text-blue-700" },
  accountant: { label: "حسابدار و مالی", color: "bg-violet-50 text-violet-700" },
};

export const ORDER_STATUS_META: Record<string, { label: string; cls: string }> = {
  pending: { label: "در انتظار بررسی", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  preparing: { label: "در حال آماده‌سازی انبار", cls: "bg-blue-50 text-blue-700 border-blue-200" },
  packed: { label: "بسته‌بندی شده", cls: "bg-violet-50 text-violet-700 border-violet-200" },
  shipped: { label: "تحویل به پیک / پست", cls: "bg-teal-50 text-teal-700 border-teal-200" },
  delivered: { label: "تحویل شده", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  cancelled: { label: "لغو شده", cls: "bg-rose-50 text-rose-700 border-rose-200" },
};

export const PAYMENT_STATUS_META: Record<string, string> = {
  pending: "در انتظار تایید",
  paid: "پرداخت آنلاین موفق",
  verified: "فیش تایید شده",
  failed: "ناموفق",
};

export const DELIVERY_LABELS: Record<string, string> = {
  city_express: "پیک فوری ۲ ساعته شهری",
  in_store_pickup: "تحویل حضوری در مغازه",
  post_pishtaz: "پست پیشتاز سراسری",
  tipax_freight: "تیپاکس / باربری (عمده)",
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  online_gateway: "درگاه بانکی شاپرک",
  card_to_card: "کارت‌به‌کارت",
  cod: "پرداخت در محل",
};
