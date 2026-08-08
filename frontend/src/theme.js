import {
  Home, ShoppingCart, CreditCard, Zap, Fuel, HeartPulse, GraduationCap,
  ShoppingBag, Plane, MoreHorizontal, Briefcase, Building2, Laptop, Sparkles,
  TrendingUp, Landmark, ShieldCheck, Gem, Building, Banknote, Smartphone,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* DESIGN TOKENS (unchanged from the original Kutumb mockup)          */
/* ------------------------------------------------------------------ */
export const palette = {
  light: {
    bg: "#F8F5EE", surface: "#FFFFFF", surfaceAlt: "#F1EBDD", ink: "#211D16",
    inkMuted: "#8A8070", primary: "#145A45", primarySoft: "#DCEEE4",
    accent: "#EE9D0E", accentSoft: "#FCEACB", danger: "#C4453A",
    dangerSoft: "#F7DEDA", info: "#2C6E8E", infoSoft: "#DCEAEF",
    border: "#E9E1D0", shadow: "0 8px 24px -12px rgba(33,29,22,0.18)",
  },
  dark: {
    bg: "#15130E", surface: "#201D16", surfaceAlt: "#282419", ink: "#F3EEE2",
    inkMuted: "#9C9280", primary: "#3CA284", primarySoft: "#1D362D",
    accent: "#F0AA2C", accentSoft: "#3A2C10", danger: "#E2726A",
    dangerSoft: "#3A211D", info: "#7EBBD3", infoSoft: "#1E323A",
    border: "#332E22", shadow: "0 8px 24px -12px rgba(0,0,0,0.5)",
  },
};

export const CAT_META = {
  Groceries: { icon: ShoppingCart, color: "#3CA284" },
  Rent: { icon: Home, color: "#8A6FD1" },
  EMI: { icon: CreditCard, color: "#C4453A" },
  Utilities: { icon: Zap, color: "#EE9D0E" },
  Fuel: { icon: Fuel, color: "#D1793B" },
  Medical: { icon: HeartPulse, color: "#E15B7A" },
  Education: { icon: GraduationCap, color: "#2C6E8E" },
  Shopping: { icon: ShoppingBag, color: "#B4862F" },
  Travel: { icon: Plane, color: "#4C87C9" },
  Miscellaneous: { icon: MoreHorizontal, color: "#8A8070" },
};

export const INCOME_META = {
  Salary: Briefcase, Business: Building2, Rent: Home, Freelance: Laptop, Other: Sparkles,
};

export const INVEST_META = {
  SIP: { icon: TrendingUp, color: "#3CA284" },
  Stocks: { icon: TrendingUp, color: "#2C6E8E" },
  "Fixed Deposit": { icon: Landmark, color: "#B4862F" },
  PPF: { icon: ShieldCheck, color: "#8A6FD1" },
  Gold: { icon: Gem, color: "#EE9D0E" },
  "Real Estate": { icon: Building, color: "#C4453A" },
};

export const ACCOUNT_META = {
  Bank: Landmark, Cash: Banknote, UPI: Smartphone,
};

export const fmt = (n) => "₹" + Math.round(n || 0).toLocaleString("en-IN");
