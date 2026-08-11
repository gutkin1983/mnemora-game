import type { ReactNode } from "react";
import { Outlet, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content:
          "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover",
      },
      { title: "MNEMORA — Auto-Shoot Roguelite" },
      {
        name: "description",
        content:
          "One-thumb auto-aim arcade roguelite. Draft power cores, clear rooms, equip weapons, upgrade hangar. Free to play.",
      },
      { name: "theme-color", content: "#0a1620" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "application-name", content: "MNEMORA" },
      { property: "og:title", content: "MNEMORA" },
      {
        property: "og:description",
        content: "Auto-shoot roguelite — move, fire, draft, clear. Free play.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/sprites/hero.png" },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  );
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="overscroll-none touch-manipulation bg-[#0c1210] text-[#f2f5f0]">
        <div
          id="app"
          className="fixed inset-0 h-[100dvh] min-h-[100dvh] w-full overflow-hidden bg-[#0c1210]"
          style={{ minHeight: "-webkit-fill-available" }}
        >
          {children}
        </div>
        <noscript>
          <div style={{padding:24,color:"#fff",background:"#0c1210",minHeight:"100vh",fontFamily:"system-ui"}}>
            JavaScript is required to play MNEMORA.
          </div>
        </noscript>
        <Scripts />
      </body>
    </html>
  );
}
