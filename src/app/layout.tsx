import type { Metadata } from "next";
import { Google_Sans_Flex, JetBrains_Mono } from "next/font/google";
import CommandPalette from "../components/CommandPalette";
import SoundProvider from "../components/SoundProvider";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "../data/site";
import "./globals.css";

const bodyFont = Google_Sans_Flex({
  variable: "--font-body",
  subsets: ["latin"],
  weight: "variable",
  adjustFontFallback: false,
});

const monoFont = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: "variable",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bodyFont.variable} ${monoFont.variable} h-full antialiased`}
    >
      <body suppressHydrationWarning className="min-h-full flex flex-col">
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{var t=localStorage.getItem("theme");var m=t==="light"||t==="dark"?t:"dark";var s=localStorage.getItem("sky-theme");var k=s==="ocean"||s==="sunset"||s==="autumn"?s:(m==="light"?"sunset":"ocean");document.documentElement.dataset.theme=m;document.documentElement.style.colorScheme=m;document.documentElement.dataset.sky=k;}catch(e){document.documentElement.dataset.theme="dark";document.documentElement.style.colorScheme="dark";document.documentElement.dataset.sky="ocean";}',
          }}
        />
        <SoundProvider />
        <CommandPalette />
        {children}
      </body>
    </html>
  );
}
