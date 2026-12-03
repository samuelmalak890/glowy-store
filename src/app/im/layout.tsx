import Link from "next/link";
import "./im.css";
import "./im-unified.css";
import { IMNav } from "./IMNav";

export default function IMLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const imUrl = process.env.NEXT_PUBLIC_IM_ACCESSORIES_URL || "https://imaccessories.vercel.app";
  return <div className="im-shell"><div className="im-announcement">✨ Authentic accessories · Fast delivery · Cash on delivery ✨</div><header className="im-header"><Link href={imUrl} className="im-brand-logo"><img src="/brand/im-accessories-logo.png" alt="IM Accessories"/></Link><IMNav baseUrl={imUrl}/></header><main>{children}</main><footer className="im-footer"><div className="im-footer-brand"><Link href={imUrl} className="im-brand-logo"><img src="/brand/im-accessories-logo.png" alt="IM Accessories"/></Link><p>Accessories selected to complete every look, every day.</p></div><div><strong>Shop</strong><Link href={`${imUrl}/products`}>All products</Link><Link href={`${imUrl}/products?category=accessories`}>Accessories</Link><Link href={`${imUrl}/cart`}>Cart</Link></div><div><strong>Contact us</strong><a href="tel:+201275966380">01275966380</a><a href="https://wa.me/201275966380" target="_blank" rel="noreferrer">WhatsApp</a><a href="https://maps.app.goo.gl/pc3Z8ivaGa7fyyQh9?g_st=ic" target="_blank" rel="noreferrer">Our location</a></div><small className="im-copyright">© {new Date().getFullYear()} IM Accessories. All rights reserved.</small></footer></div>;
}
