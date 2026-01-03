export const NAV_ITEMS = [
  { key: "jobs", icon: "work", route: "/jobs", matchers: ["/jobs"] },
  { key: "messages", icon: "chat_bubble", route: "/messages", matchers: ["/messages"] },
  { key: "calendar", icon: "calendar_month", route: "/calendar", matchers: ["/calendar"] },
  { key: "home", icon: "home", route: "/", matchers: ["/"] },
  { key: "invoices", icon: "receipt_long", route: "/invoices", matchers: ["/invoices"] },
  { key: "customers", icon: "groups", route: "/customers", matchers: ["/customers"] },
  { key: "settings", icon: "settings", route: "/settings", matchers: ["/settings", "/team"] },
] as const;

export type NavKey = (typeof NAV_ITEMS)[number]["key"];

export function resolveNavKey(pathname: string): NavKey | null {
  if (pathname === "/") {
    return "home";
  }

  for (const item of NAV_ITEMS) {
    if (item.key === "home") {
      continue;
    }
    const matches = item.matchers.some(
      (base) => pathname === base || pathname.startsWith(`${base}/`),
    );
    if (matches) {
      return item.key;
    }
  }

  return null;
}

export function resolveNavIndex(pathname: string) {
  const key = resolveNavKey(pathname);
  if (!key) {
    return -1;
  }
  return NAV_ITEMS.findIndex((item) => item.key === key);
}

export function isNavRootPath(pathname: string) {
  return NAV_ITEMS.some((item) => item.route === pathname);
}

export function resolveNavParentRoute(pathname: string) {
  if (pathname === "/") {
    return "/";
  }

  for (const item of NAV_ITEMS) {
    if (item.key === "home") {
      continue;
    }
    const matches = item.matchers.some(
      (base) => pathname === base || pathname.startsWith(`${base}/`),
    );
    if (matches) {
      return item.route;
    }
  }

  return null;
}
