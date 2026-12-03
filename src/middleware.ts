import { NextRequest, NextResponse } from "next/server";

const imRoutes = ["/", "/products", "/cart", "/checkout"];

export function middleware(request: NextRequest) {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  const isIMDomain = host.startsWith("im-accessories.") || host.startsWith("imaccessories.") || host.startsWith("im-accessories-") || host.startsWith("imaccessories-");
  if (!isIMDomain || request.nextUrl.pathname.startsWith("/im") || !imRoutes.some((route) => request.nextUrl.pathname === route || request.nextUrl.pathname.startsWith(`${route}/`))) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = `/im${request.nextUrl.pathname === "/" ? "" : request.nextUrl.pathname}`;
  return NextResponse.rewrite(url);
}

export const config = { matcher: ["/", "/products/:path*", "/cart/:path*", "/checkout/:path*"] };
