"use client";

import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons/design-icons";
import { buttonClassName } from "@/components/ui/button";
import { useAccount } from "@/features/account";
import { bookHref } from "@/features/booking/book-link";
import { localePath, type Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";

interface HeaderCtaProps {
  locale: Locale;
  signIn: string;
  bookNow: string;
  account: string;
  /** In the header bar: hide the Sign In link on very narrow phones (the menu still has it). */
  compact?: boolean;
}

/** "Sign In" (or "Account" once signed in) as a text link, then the gold "Book Now". */
export function HeaderCta({ locale, signIn, bookNow, account, compact = false }: HeaderCtaProps) {
  const { user } = useAccount();

  return (
    <>
      <Link
        href={localePath(locale, "/account")}
        className={cn(
          "inline-flex min-h-11 items-center text-sm leading-[1.2] font-medium whitespace-nowrap transition-opacity hover:opacity-70 xl:text-[0.9375rem]",
          compact && "max-[399px]:hidden",
        )}
      >
        {user ? account : signIn}
      </Link>
      <Link href={bookHref(locale)} className={cn(buttonClassName({ size: "compact" }))}>
        {bookNow}
        <ArrowRightIcon className="hidden xl:block rtl:-scale-x-100" />
      </Link>
    </>
  );
}
