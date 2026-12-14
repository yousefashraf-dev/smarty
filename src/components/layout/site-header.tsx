"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Menu, Search, ShoppingBag } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { SITE_NAV } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { cartCount, useCartStore } from "@/stores/cart";
import { Logo } from "@/components/brand/logo";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SearchOverlay } from "@/components/layout/search-overlay";

export function SiteHeader() {
  const t = useTranslations();
  const pathname = usePathname();
  const lines = useCartStore((state) => state.lines);
  const count = cartCount(lines);

  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function onOpenCart() {
      setCartOpen(true);
    }
    window.addEventListener("smarty:open-cart", onOpenCart);
    return () => window.removeEventListener("smarty:open-cart", onOpenCart);
  }, []);

  return (
    <>
      <div className="relative z-40 bg-gradient-to-r from-brand-900 via-brand-800 to-brand-900 text-white">
        <div className="container flex h-9 items-center justify-center">
          <p className="truncate text-center text-[11px] font-medium tracking-wide text-white/85 sm:text-xs">
            {t("header.announcement")}
          </p>
        </div>
      </div>

      <header
        className={cn(
          "sticky top-0 z-40 transition-all duration-500 ease-luxury",
          scrolled
            ? "glass-strong border-b border-brand-900/10 shadow-soft"
            : "border-b border-white/40 bg-white/40 backdrop-blur-xl",
        )}
      >
        <div
          className={cn(
            "container flex items-center justify-between gap-2 transition-all duration-500 ease-luxury md:gap-4",
            scrolled ? "h-14 md:h-16" : "h-16 md:h-20",
          )}
        >
          <div className="flex min-w-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="grid size-11 place-items-center rounded-full text-foreground transition-colors hover:bg-muted lg:hidden"
              aria-label={t("common.menu")}
              aria-expanded={menuOpen}
            >
              <Menu className="size-5" />
            </button>

            <Link
              href="/"
              className="shrink-0 rounded-lg py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Logo showArabic />
            </Link>
          </div>

          <nav
            className="hidden items-center gap-5 lg:flex xl:gap-7"
            aria-label={t("common.menu")}
          >
            {SITE_NAV.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.key}
                  href={item.href}
                  data-active={active}
                  className={cn(
                    "link-underline whitespace-nowrap py-2 text-sm font-medium transition-colors",
                    active
                      ? "text-brand-deep"
                      : "text-muted-foreground hover:text-brand-deep",
                  )}
                >
                  {t(`nav.${item.key}`)}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="grid size-11 place-items-center rounded-full text-foreground transition-colors hover:bg-muted"
              aria-label={t("common.search")}
            >
              <Search className="size-5" />
            </button>

            <LanguageSwitcher className="hidden sm:inline-flex" />

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative grid size-11 place-items-center rounded-full text-foreground transition-colors hover:bg-muted"
              aria-label={t("common.openCart")}
            >
              <ShoppingBag className="size-5" />
              {mounted && count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 22 }}
                  className="absolute -top-0.5 end-0 grid min-w-5 place-items-center rounded-full bg-brand-600 px-1.5 text-[10px] font-bold text-white shadow-sm"
                >
                  {count > 99 ? "99+" : count}
                </motion.span>
              )}
            </button>
          </div>
        </div>
      </header>

      <MobileNav open={menuOpen} onOpenChange={setMenuOpen} />
      <SearchOverlay open={searchOpen} onOpenChange={setSearchOpen} />
      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </>
  );
}
