import Link from "next/link";
import "./im.css";

export default function IMLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="im-shell"><div className="im-topbar">IM ACCESSORIES · timeless pieces for every day <Link href="/">Visit Glowy Store →</Link></div><header className="im-header"><Link href="/im" className="im-logo"><b>IM</b><span>ACCESSORIES</span></Link><nav><Link href="/im">Home</Link><Link href="/im/products">Shop</Link><Link href="/im/products?category=accessories">Collections</Link><Link href="/im/cart">Bag</Link></nav></header><main>{children}</main><footer className="im-footer"><div className="im-logo"><b>IM</b><span>ACCESSORIES</span></div><p>Effortless accessories, shared inventory, and simple shopping.</p><Link href="/">← Discover Glowy Store</Link></footer></div>;
}
