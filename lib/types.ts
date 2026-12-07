export type Plan = {
  tier: string;
  name: string;
  priceUsd: number;
  storageGb: number;
  transferGb: number;
  projectLimit: number;
  buildMinutes: number;
  bestFor: string;
};

export type Addon = {
  key: "STORAGE" | "TRANSFER" | "BUILD";
  name: string;
  unit: string;
  priceUsd: number;
  qty: number;
  storageGb?: number;
  transferGb?: number;
  buildMinutes?: number;
};

export type Meter = { used: number; limit: number; percent: number; alert: number | null };

export type WorkspaceSummary = {
  user: { id: string; email: string; name: string; role: string; verificationRequired?: boolean; emailVerified: boolean };
  role?: "OWNER" | "ADMIN" | "MEMBER" | "VIEWER";
  workspace: {
    id: string;
    name: string;
    slug: string;
    plan: string;
    planDetails: Plan;
    usagePeriodStart: string;
    usagePeriodReset: string;
    subscription: { status: string | null; currentPeriodEnd: string | null; cancelAtPeriodEnd: boolean } | null;
  };
  entitlements: {
    storageGb: number;
    transferGb: number;
    projectLimit: number;
    buildMinutes: number;
    source: "PLAN" | "GRANT";
    complimentary: boolean;
  };
  addons: Addon[];
  usage: { storage: Meter; transfer: Meter; projects: Meter; buildMinutes: Meter; files: number };
  grant: { id: string; label: string; reason: string; startsAt: string; expiresAt: string | null } | null;
};

export type Project = {
  id: string;
  name: string;
  slug: string;
  framework: string;
  repoUrl: string | null;
  branch: string;
  status: string;
  storageUsedMb: number;
  createdAt: string;
};

export type UpgradeRequest = {
  id: string;
  requestedPlan: string | null;
  addonKey: string | null;
  addonQty: number | null;
  message: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
};

export function formatBytes(bytes: number) {
  if (bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const v = bytes / 1024 ** i;
  return `${+v.toFixed(v >= 100 || i === 0 ? 0 : 1)} ${units[i]}`;
}

export function formatGb(gb: number) {
  if (gb > 0 && gb < 1) return formatBytes(gb * 1024 ** 3);
  if (gb >= 1024) return `${+(gb / 1024).toFixed(gb % 1024 === 0 ? 0 : 1)} TB`;
  return `${+gb.toFixed(gb % 1 === 0 ? 0 : 1)} GB`;
}
