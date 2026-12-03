"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/app/actions/auth";
import type { Locale } from "@/lib/locale";
import { SiteControls } from "./SiteControls";

export function HeaderNav({ locale, staff }: { locale: Locale; staff: boolean }) {
  const [open, setOpen] = useState(false); const path = usePathname(); const ar = locale === "ar";
  const imUrl = process.env.NEXT_PUBLIC_IM_ACCESSORIES_URL || "/im";
  const links = [{ href: "/", label: ar ? "الرئيسية" : "Home" }, { href: "/products", label: ar ? "تسوّقي" : "Shop" }, { href: "/products?category=skincare", label: ar ? "العناية" : "Skincare" }, { href: "/products?category=accessories", label: ar ? "إكسسوارات" : "Accessories" }, { href: "/cart", label: ar ? "السلة" : "Cart" }, { href: imUrl, label: ar ? "IM Accessories" : "IM Accessories" }];
  return <nav className={open ? "main-nav is-open" : "main-nav"} aria-label="Main navigation"><button className="menu-toggle" type="button" aria-expanded={open} aria-controls="main-nav-links" onClick={() => setOpen(!open)}><span/><span/><span/><b>{ar ? "القائمة" : "Menu"}</b></button><div id="main-nav-links" className="nav-links">{links.map(link => <Link onClick={() => setOpen(false)} className={path === link.href.split("?")[0] ? "active" : ""} href={link.href} key={link.href}>{link.label}</Link>)}{staff && <><span className="nav-divider" aria-hidden="true"/><Link onClick={() => setOpen(false)} className="admin-link" href="/admin">{ar ? "الإدارة" : "Admin"}</Link><form action={logout}><button className="link-button signout-button">{ar ? "خروج" : "Sign out"}</button></form></>}<SiteControls locale={locale}/></div></nav>;
}
