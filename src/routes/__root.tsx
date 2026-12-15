import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "رویال فام | جذب مشتری محلی" },
      { name: "description", content: "رویال فام شبکهٔ تبلیغات محلی برای سالن و کلینیک زیبایی، سپس بقیهٔ خدمات، در ۲۲ منطقهٔ تهران، شهرستان‌های استان، ۳۱ استان و پنج شهر کانونی." },
      { name: "theme-color", content: "#8C2F40" },
      { name: "robots", content: "index,follow" },
      { name: "geo.region", content: "IR-23" },
      { name: "geo.placename", content: "تهران" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
    ],
  }),
  component: () => (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <AuthProvider>
          <Outlet />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
});
