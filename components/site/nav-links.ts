import { chrome, SERVICE_SLUGS, type Copy, type ServiceSlug } from "@/lib/i18n";

/**
 * Navigation model, kept out of the header component so the desktop bar
 * and the mobile sheet render from one list. PRD 6.2: flat, one level of
 * dropdown, six services and nothing deeper.
 */

export interface NavItem {
  label: Copy;
  path: string;
  children?: NavItem[];
}

export const serviceItems: NavItem[] = SERVICE_SLUGS.map((slug: ServiceSlug) => ({
  label: chrome.services[slug],
  path: `/services/${slug}`,
}));

/**
 * `path` on an item with children is a match prefix for the active
 * state, not a destination: there is no /services index page, only the
 * six service pages under it. Renderers link the children, never the
 * parent.
 */
export const navItems: NavItem[] = [
  { label: chrome.nav.fleet, path: "/fleet" },
  { label: chrome.nav.services, path: "/services", children: serviceItems },
  { label: chrome.nav.about, path: "/about" },
  { label: chrome.nav.contact, path: "/contact" },
];
