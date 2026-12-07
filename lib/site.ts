/** Public site URL used for sitemap/robots. Set NEXT_PUBLIC_SITE_URL when you add a custom domain. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://storearageuser.vercel.app").replace(/\/$/, "");

/** Admin portal sign-in page (separate app). */
export const ADMIN_URL = (process.env.NEXT_PUBLIC_ADMIN_URL ?? "https://storearageadmin.vercel.app").replace(/\/$/, "");
