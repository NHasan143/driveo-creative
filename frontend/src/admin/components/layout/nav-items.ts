import {
  CarFront,
  CircleHelp,
  FileText,
  Gauge,
  LayoutDashboard,
  Map,
  MapPin,
  Network,
  Search,
  Settings2,
  ShieldCheck,
  Signpost,
  Sparkles,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  description: string;
  /** Only shown to superusers (their staff session says so). */
  superuserOnly?: boolean;
  /** Extra words the command menu matches, e.g. "metadata" for Search appearance. */
  keywords?: string;
}

export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, description: "Content and SEO at a glance" }],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/pages", label: "Pages", icon: FileText, description: "Headings, photos and SEO of the website's pages", keywords: "home about fleet business" },
      { href: "/admin/services", label: "Services", icon: Sparkles, description: "What Driveo offers" },
      { href: "/admin/tours", label: "Tours", icon: Map, description: "National and international chauffeur tours" },
      { href: "/admin/fleet", label: "Fleet", icon: CarFront, description: "Vehicle classes" },
      { href: "/admin/cities", label: "Cities", icon: MapPin, description: "Where Driveo operates" },
      { href: "/admin/faqs", label: "FAQs", icon: CircleHelp, description: "Questions and answers shown on pages", keywords: "questions answers" },
    ],
  },
  {
    label: "SEO",
    items: [
      { href: "/admin/seo", label: "SEO overview", icon: Gauge, description: "Site score and what to fix next", keywords: "audit score health" },
      { href: "/admin/seo/search-appearance", label: "Search appearance", icon: Search, description: "Titles and descriptions of every page", keywords: "meta title description google serp" },
      { href: "/admin/seo/redirects", label: "Redirects", icon: Signpost, description: "Send old addresses to new pages", keywords: "301 302 url" },
      { href: "/admin/seo/indexing", label: "Sitemap & indexing", icon: Network, description: "What search engines may crawl", keywords: "robots sitemap noindex" },
      { href: "/admin/seo/settings", label: "SEO settings", icon: Settings2, description: "Defaults, business details, verification", keywords: "structured data schema json-ld google search console" },
    ],
  },
  {
    label: "People",
    items: [
      { href: "/admin/customers", label: "Customers", icon: Users, description: "Website accounts" },
      { href: "/admin/staff", label: "Staff", icon: ShieldCheck, description: "Admin accounts", superuserOnly: true },
      { href: "/admin/account", label: "My account", icon: UserRound, description: "Your details and password" },
    ],
  },
];

/** Public website (same app), linked from the admin for checking changes. */
export const WEBSITE_URL = "/";
