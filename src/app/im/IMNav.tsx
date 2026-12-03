"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function IMNav({ baseUrl }: { baseUrl: string }) {
  const pathname = usePathname();
  const links = [
    { href: baseUrl, label: "Home", active: pathname === "/" || pathname === "/im" },
    { href: `${baseUrl}/products`, label: "Shop", active: pathname === "/products" || pathname === "/im/products" },
    { href: `${baseUrl}/products?category=accessories`, label: "Accessories", active: pathname === "/products" || pathname === "/im/products" },
    { href: `${baseUrl}/cart`, label: "Cart", active: pathname === "/cart" || pathname === "/im/cart" },
  ];
  return <nav className="im-nav" aria-label="IM Accessories navigation">{links.map(link => <Link href={link.href} className={link.active ? "active" : ""} aria-current={link.active ? "page" : undefined} key={link.label}>{link.label}</Link>)}</nav>;
}
