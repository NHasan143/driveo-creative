import Link from "next/link";
import { BrandLogo } from "@/components/brand/brand-logo";
import { ANCHORS } from "@/config/navigation";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { NavService } from "@/lib/content/site-services";
import { HeaderCta } from "./header-cta";
import { HeaderFrame } from "./header-frame";
import { LanguageSwitcher } from "./language-switcher";
import { MobileMenu, type MobileMenuLinks } from "./mobile-menu";
import { NavDropdown } from "./nav-dropdown";

interface SiteHeaderProps {
  locale: Locale;
  nav: Dictionary["nav"];
  site: Dictionary["site"]["nav"];
  services: NavService[];
}

const linkClass =
  "inline-flex min-h-11 items-center text-[0.9375rem] leading-[1.2] font-medium whitespace-nowrap transition-opacity hover:opacity-70";

/** Logo, the design's five menu items (xl and up), language, Sign In and Book Now; a menu below xl. */
export function SiteHeader({ locale, nav, site, services }: SiteHeaderProps) {
  const href = (path: string) => localePath(locale, path);
  const links: MobileMenuLinks = {
    tours: {
      label: site.chauffeurTours,
      badge: site.newBadge,
      items: [
        { href: href("/tours/national"), label: site.nationalTours },
        { href: href("/tours/international"), label: site.internationalTours },
        { href: `${href("/tours")}#design`, label: site.designYourOwn },
      ],
      footer: { href: href("/tours"), label: site.allTours },
    },
    services: {
      label: site.ourServices,
      items: services.map((service) => ({ href: href(service.path), label: service.title, icon: service.icon })),
      footer: { href: href("/services"), label: site.allServices },
    },
    business: {
      label: site.forBusiness,
      items: site.businessMenu.map((item) => ({ href: `${href("/business")}#${item.hash}`, label: item.label })),
      footer: { href: href("/business"), label: site.forBusiness },
    },
    chauffeurs: { href: href("/chauffeurs"), label: site.forChauffeurs },
    help: { href: href("/help"), label: site.help },
    more: [
      { href: href("/fleet"), label: site.fleet },
      { href: href("/about"), label: site.about },
      { href: `#${ANCHORS.contact}`, label: site.contactUs },
    ],
  };

  return (
    <HeaderFrame>
      <div className="site-shell flex h-[var(--header-height)] items-center gap-4 xl:gap-8">
        <Link href={href("/")} className="flex shrink-0 items-center" aria-label={nav.home}>
          <BrandLogo tone="light" tagline={site.exclusive} priority className="hidden group-data-[overlay]/header:block" />
          <BrandLogo tone="dark" tagline={site.exclusive} priority className="group-data-[overlay]/header:hidden" />
        </Link>

        <nav aria-label={nav.main} className="mx-auto hidden items-center gap-6 xl:flex">
          <NavDropdown
            label={links.tours.label}
            badge={links.tours.badge}
            items={links.tours.items}
            footer={links.tours.footer}
            className={`${linkClass} font-semibold text-gold-deep group-data-[overlay]/header:text-gold`}
          />
          <NavDropdown label={links.services.label} items={links.services.items} footer={links.services.footer} className={linkClass} />
          <NavDropdown label={links.business.label} items={links.business.items} footer={links.business.footer} className={linkClass} />
          <Link href={links.chauffeurs.href} className={linkClass}>
            {links.chauffeurs.label}
          </Link>
          <Link href={links.help.href} className={linkClass}>
            {links.help.label}
          </Link>
        </nav>

        <div className="ms-auto flex shrink-0 items-center gap-3 xl:ms-0 xl:gap-4">
          <div className="hidden items-center gap-4 xl:flex">
            <LanguageSwitcher locale={locale} label={nav.language} />
            <span aria-hidden="true" className="h-3.5 w-px bg-current opacity-60" />
          </div>
          <HeaderCta locale={locale} signIn={site.signIn} bookNow={site.bookNow} account={nav.account} compact />
          <MobileMenu locale={locale} nav={nav} site={site} links={links} />
        </div>
      </div>
    </HeaderFrame>
  );
}
