"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { DICT, Lang } from "@/lib/i18n";

export interface CartItem {
  productId: number;
  variantId: number;
  slug: string;
  title: string;
  variantLabel: string;
  emoji: string;
  price: number;
  wholesalePrice?: number | null;
  wholesaleMinQty?: number;
  qty: number;
  expiryDate?: string | null;
}

export interface AuthUser {
  id: number;
  phone: string;
  full_name: string;
  role: string;
  customer_tier: string;
  tier_discount_percent: string | number;
  city: string;
  address: string;
}

export interface CategoryItem {
  id: number;
  parent_id: number | null;
  slug: string;
  name_fa: string;
  name_tr: string;
  name_en: string;
  icon: string;
  sort_order: number;
}

export interface CompanyInfo {
  brand_fa: string;
  brand_tr: string;
  brand_en: string;
  tagline_fa: string;
  tagline_tr: string;
  tagline_en: string;
  phones: string[];
  sales_phone: string;
  support_hours_fa: string;
  address_fa: string;
  address_tr: string;
  address_en: string;
  neshan_lat: number;
  neshan_lng: number;
  neshan_url: string;
  bale_channel_url: string;
  bale_share_text: string;
  telegram_channel_url: string;
  about_fa: string;
  about_tr: string;
  about_en: string;
  announcement_fa: string;
  announcement_tr: string;
  announcement_en: string;
  second_language: "tr" | "en";
  card_to_card_number: string;
  card_to_card_owner: string;
  enable_cod: boolean;
  enable_card_to_card: boolean;
  enable_online_gateway: boolean;
  enable_in_store_pickup: boolean;
}

interface StoreContextType {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: string) => string;
  user: AuthUser | null;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, "qty">, qty?: number) => void;
  updateQty: (variantId: number, qty: number) => void;
  removeItem: (variantId: number) => void;
  clearCart: () => void;
  cartCount: number;
  categories: CategoryItem[];
  company: CompanyInfo | null;
  affiliateRef: string;
  setAffiliateRef: (code: string) => void;
  loginOpen: boolean;
  setLoginOpen: (v: boolean) => void;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("fa");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [company, setCompany] = useState<CompanyInfo | null>(null);
  const [affiliateRef, setAffiliateRefState] = useState("");
  const [loginOpen, setLoginOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((prev) => (prev === msg ? "" : prev)), 2800);
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    if (typeof window !== "undefined") {
      localStorage.setItem("gp_lang", l);
      document.documentElement.lang = l;
      document.documentElement.dir = l === "fa" ? "rtl" : "ltr";
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const r = await fetch("/api/auth/me");
      const d = await r.json();
      setUser(d.user || null);
    } catch {
      setUser(null);
    }
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/me", { method: "DELETE" });
    setUser(null);
    showToast("از حساب کاربری خارج شدید");
  }, [showToast]);

  useEffect(() => {
    // Load local preferences
    const savedLang = (localStorage.getItem("gp_lang") as Lang) || "fa";
    setLang(savedLang);
    try {
      const savedCart = JSON.parse(localStorage.getItem("gp_cart") || "[]");
      if (Array.isArray(savedCart)) setCart(savedCart);
    } catch {}

    // Capture affiliate ?ref=CODE from URL
    const params = new URLSearchParams(window.location.search);
    const refParam = params.get("ref");
    if (refParam) {
      const clean = refParam.trim().toUpperCase();
      localStorage.setItem("gp_ref", clean);
      setAffiliateRefState(clean);
    } else {
      const savedRef = localStorage.getItem("gp_ref") || "";
      if (savedRef) setAffiliateRefState(savedRef);
    }

    fetch("/api/bootstrap")
      .then((r) => r.json())
      .then((d) => {
        if (d.categories) setCategories(d.categories);
        if (d.settings?.company_info) setCompany(d.settings.company_info);
        if (d.user) setUser(d.user);
      })
      .catch(() => {});
  }, [setLang]);

  useEffect(() => {
    localStorage.setItem("gp_cart", JSON.stringify(cart));
  }, [cart]);

  const setAffiliateRef = useCallback((code: string) => {
    const clean = code.trim().toUpperCase();
    setAffiliateRefState(clean);
    localStorage.setItem("gp_ref", clean);
  }, []);

  const addToCart = useCallback(
    (item: Omit<CartItem, "qty">, qty = 1) => {
      setCart((prev) => {
        const idx = prev.findIndex((x) => x.variantId === item.variantId);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], qty: copy[idx].qty + qty };
          return copy;
        }
        return [...prev, { ...item, qty }];
      });
      showToast(`🛒 «${item.title}» به سبد خرید اضافه شد`);
    },
    [showToast]
  );

  const updateQty = useCallback((variantId: number, qty: number) => {
    setCart((prev) =>
      qty <= 0 ? prev.filter((x) => x.variantId !== variantId) : prev.map((x) => (x.variantId === variantId ? { ...x, qty } : x))
    );
  }, []);

  const removeItem = useCallback((variantId: number) => {
    setCart((prev) => prev.filter((x) => x.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const t = useCallback((k: string) => DICT[lang]?.[k] || DICT.fa[k] || k, [lang]);

  const cartCount = cart.reduce((acc, x) => acc + x.qty, 0);

  return (
    <StoreContext.Provider
      value={{
        lang,
        setLang,
        t,
        user,
        refreshUser,
        logout,
        cart,
        addToCart,
        updateQty,
        removeItem,
        clearCart,
        cartCount,
        categories,
        company,
        affiliateRef,
        setAffiliateRef,
        loginOpen,
        setLoginOpen,
        showToast,
      }}
    >
      {children}
      {toastMsg && (
        <div className="fixed bottom-20 md:bottom-6 left-4 z-[9999] bg-dk-main text-white border-r-4 border-brand-primary px-4 py-3 rounded-lg shadow-xl text-xs md:text-sm font-bold animate-bounce">
          {toastMsg}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
