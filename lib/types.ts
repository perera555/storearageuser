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

export type Meter = { used: number; limit: number; percent: number; alert: number | null };

export type WorkspaceSummary = {
  user: { id: string; email: string; name: string; role: string };
  workspace: {
    id: string;
    name: string;
    slug: string;
    plan: string;
    planDetails: Plan;
    usagePeriodStart: string;
    usagePeriodReset: string;
  };
  entitlements: {
    storageGb: number;
    transferGb: number;
    projectLimit: number;
    buildMinutes: number;
    source: "PLAN" | "GRANT";
    complimentary: boolean;
  };
  usage: { storage: Meter; transfer: Meter; projects: Meter; buildMinutes: Meter };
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
  requestedPlan: string;
  message: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
};

export function formatGb(gb: number) {
  if (gb >= 1024) return `${+(gb / 1024).toFixed(gb % 1024 === 0 ? 0 : 1)} TB`;
  if (gb < 1 && gb > 0) return `${Math.round(gb * 1024)} MB`;
  return `${+gb.toFixed(gb % 1 === 0 ? 0 : 1)} GB`;
}
