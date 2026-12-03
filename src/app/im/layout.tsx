import Link from "next/link";
import "./im.css";

export default function IMLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const imUrl = process.env.NEXT_PUBLIC_IM_ACCESSORIES_URL || "/im";
  const glowyUrl = process.env.NEXT_PUBLIC_GLOWY_URL || "/";
  return <div className="im-shell"><div className="im-topbar">IM ACCESSORIES · timeless pieces for every day <Link href={glowyUrl}>Visit Glowy Store →</Link></div><header className="im-header"><Link href={imUrl} className="im-logo"><img src="/brand/im-accessories-logo.jpg" alt="IM Accessories"/></Link><nav><Link href={imUrl}>Home</Link><Link href={`${imUrl}/products`}>Shop</Link><Link href={`${imUrl}/products?category=accessories`}>Collections</Link><Link href={`${imUrl}/cart`}>Bag</Link></nav></header><main>{children}</main><footer className="im-footer"><Link href={imUrl} className="im-logo"><img src="/brand/im-accessories-logo.jpg" alt="IM Accessories"/></Link><p>Effortless accessories, shared inventory, and simple shopping.</p><Link href={glowyUrl}>← Discover Glowy Store</Link></footer></div>;
}
