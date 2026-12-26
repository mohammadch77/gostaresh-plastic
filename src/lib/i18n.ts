export type Lang = "fa" | "tr" | "en";

export const TIER_META: Record<
  string,
  { fa: string; tr: string; en: string; discount: number; color: string }
> = {
  home: { fa: "مشتری خانگی (عادی)", tr: "Ev Müşterisi", en: "Home Baker", discount: 0, color: "#64748B" },
  loyal: { fa: "مشتری وفادار (نقره‌ای)", tr: "Sadık Müşteri", en: "Loyal Member", discount: 4, color: "#0D9488" },
  pro_baker: { fa: "قناد و کارگاه (طلایی)", tr: "Profesyonel Pastacı", en: "Pro Baker", discount: 7, color: "#7C3AED" },
  wholesale: { fa: "همکار عمده‌فروش (الماسی)", tr: "Toptan Bayi", en: "Wholesale Partner", discount: 12, color: "#D97218" },
};

export const DICT: Record<Lang, Record<string, string>> = {
  fa: {
    dir: "rtl",
    brand: "گسترش پلاستیک",
    searchPlaceholder: "جستجو در گسترش پلاستیک (از آرد و شکلات تا قالب سیلیکونی و ظرف کیک)...",
    loginRegister: "ورود | ثبت‌نام",
    categories: "دسته‌بندی کالاها",
    amazing: "شگفت‌انگیزها",
    bestsellers: "پرفروش‌ترین‌ها",
    affiliate: "همکاری در فروش",
    proClub: "باشگاه همکاران قناد",
    contactLocation: "شماره تماس و نقشه نشان",
    adminPanel: "پنل مدیریت",
    expressActive: "ارسال فوری ۲ ساعته فعال است",
    amazingTitle: "پیشنهاد شگفت‌انگیز قنادی",
    viewAll: "مشاهده همه",
    toman: "تومان",
    addToCart: "افزودن به سبد خرید",
    inStock: "موجود در انبار گسترش پلاستیک",
    outOfStock: "ناموجود",
    expressToday: "ارسال فوری امروز",
    wholesaleBadge: "قیمت پلکانی همکار",
    cart: "سبد خرید",
    home: "خانه",
    myAccount: "حساب من",
    catalog: "همه کالاها",
    qrCode: "کیوآرکد کالا",
    shareBale: "اشتراک در بله",
    openNeshan: "مسیریابی با نشان",
    directCall: "تماس مستقیم",
    reorder: "خرید دوباره سریع",
    expiryLabel: "تاریخ انقضا",
    paymentMethods: "انتخاب نحوه پرداخت",
    deliveryMethods: "انتخاب نحوه دریافت اجناس",
  },
  tr: {
    dir: "ltr",
    brand: "Gostaresh Plastik",
    searchPlaceholder: "Ara: pastacılık unu, kuvertür çikolata, silikon kalıp, pasta kabı...",
    loginRegister: "Giriş | Kayıt",
    categories: "Kategoriler",
    amazing: "Fırsatlar",
    bestsellers: "Çok Satanlar",
    affiliate: "Satış Ortaklığı",
    proClub: "Pastacı Kulübü",
    contactLocation: "İletişim & Konum",
    adminPanel: "Yönetim Paneli",
    expressActive: "2 Saatte Hızlı Teslimat",
    amazingTitle: "Günün Pastacılık Fırsatları",
    viewAll: "Tümünü Gör",
    toman: "Toman",
    addToCart: "Sepete Ekle",
    inStock: "Stokta Mevcut",
    outOfStock: "Tükendi",
    expressToday: "Bugün Hızlı Kargo",
    wholesaleBadge: "Toptan Fiyat",
    cart: "Sepetim",
    home: "Ana Sayfa",
    myAccount: "Hesabım",
    catalog: "Tüm Ürünler",
    qrCode: "Ürün QR Kodu",
    shareBale: "Bale ile Paylaş",
    openNeshan: "Neshan Harita",
    directCall: "Hemen Ara",
    reorder: "Tekrar Sipariş",
    expiryLabel: "Son Kullanma",
    paymentMethods: "Ödeme Yöntemi",
    deliveryMethods: "Teslimat Yöntemi",
  },
  en: {
    dir: "ltr",
    brand: "Gostaresh Plastic",
    searchPlaceholder: "Search flour, couverture chocolate, silicone molds, cake containers...",
    loginRegister: "Login | Sign Up",
    categories: "Categories",
    amazing: "Flash Deals",
    bestsellers: "Bestsellers",
    affiliate: "Affiliate Program",
    proClub: "Pro Bakers Club",
    contactLocation: "Phones & Map",
    adminPanel: "Admin Panel",
    expressActive: "2-Hour Express Active",
    amazingTitle: "Confectionery Flash Deals",
    viewAll: "View All",
    toman: "Toman",
    addToCart: "Add to Cart",
    inStock: "In Stock at Gostaresh Plastic",
    outOfStock: "Out of Stock",
    expressToday: "Express Today",
    wholesaleBadge: "Wholesale Tier",
    cart: "Cart",
    home: "Home",
    myAccount: "Account",
    catalog: "All Products",
    qrCode: "Product QR",
    shareBale: "Share on Bale",
    openNeshan: "Open in Neshan",
    directCall: "Call Now",
    reorder: "Quick Re-Order",
    expiryLabel: "Expiry Date",
    paymentMethods: "Payment Method",
    deliveryMethods: "Delivery Method",
  },
};

export function formatPrice(amount: number | string, lang: Lang = "fa"): string {
  const n = Number(amount) || 0;
  if (lang === "fa") {
    return n.toLocaleString("fa-IR");
  }
  return n.toLocaleString("en-US");
}

export function pickLang<T extends Record<string, unknown>>(
  row: T,
  base: string,
  lang: Lang
): string {
  const target = row[`${base}_${lang}`];
  if (typeof target === "string" && target.trim().length > 0) return target;
  const fa = row[`${base}_fa`];
  return typeof fa === "string" ? fa : "";
}
