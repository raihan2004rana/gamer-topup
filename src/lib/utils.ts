export function formatBDT(amount: number, showDecimals = false): string {
  const num = Number.isFinite(amount) ? amount : 0;
  const formatted = num.toLocaleString("en-US", {
    minimumFractionDigits: showDecimals ? 2 : Number.isInteger(num) ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `৳ ${formatted}`;
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function generateCode(prefix: string): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${y}${m}${d}-${rand}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function formatDate(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function cn(...classes: (string | boolean | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export const PAYMENT_METHOD_META = {
  WALLET: {
    label: "Gamer Topup Wallet",
    short: "Wallet",
    accent: "#10b981",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  BKASH: {
    label: "bKash",
    short: "bKash",
    accent: "#e2136e",
    badgeClass: "bg-pink-500/15 text-pink-300 border-pink-500/30",
  },
  NAGAD: {
    label: "Nagad",
    short: "Nagad",
    accent: "#f97316",
    badgeClass: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  },
  ROCKET: {
    label: "Rocket",
    short: "Rocket",
    accent: "#8b5cf6",
    badgeClass: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  },
} as const;

export const ORDER_STATUS_META = {
  PENDING: {
    label: "Pending",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  PROCESSING: {
    label: "Processing",
    badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
  COMPLETED: {
    label: "Completed",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  CANCELLED: {
    label: "Cancelled",
    badgeClass: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  },
} as const;

export const DEPOSIT_STATUS_META = {
  PENDING: {
    label: "Pending",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  APPROVED: {
    label: "Approved",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  REJECTED: {
    label: "Rejected",
    badgeClass: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  },
} as const;

export const CATEGORY_LABELS: Record<string, string> = {
  ALL: "All Games",
  POPULAR: "Popular Item",
  FREE_FIRE: "Free Fire Topup",
  TOPUP: "UID Top-Up",
  MEMBERSHIP: "Memberships",
  GIFT_CARD: "Gift Cards",
};
