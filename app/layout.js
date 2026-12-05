import { GoogleAnalytics } from "@next/third-parties/google";
import ServiceWorkerRegistrar from "./ServiceWorkerRegistrar";
import AnalyticsUser from "./AnalyticsUser";
import IOSAppSheet from "./IOSAppSheet";
import { Fraunces, IBM_Plex_Mono, Libre_Caslon_Display } from "next/font/google";
import "./globals.css";
import { HOME_TITLE } from "../src/utils/appNav";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

// For the large page titles only (the font-hero class). Caslon is the face of
// the printed books people collect here, which Fraunces isn't. It ships in a
// single regular weight and goes spindly below about 30px, so section headings
// and the titles on photo-less book jackets stay Fraunces semibold.
const caslonDisplay = Libre_Caslon_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-caslon-display",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
});

const siteUrl = "https://firstfinder.app";
const description = "A free, open-source catalog for collectors — not for shops. Photograph a find and get its edition, condition, and what copies like it actually sell for.";

// The bare name is a weak title: it carries no keywords, and an unrelated iOS
// app already owns "FirstFinder" in search results. Leading with what the app
// does gives Google something to match a query against.
const defaultTitle = HOME_TITLE;

// Matches the manifest's theme_color, so an installed window's title bar is
// the app's green rather than the browser's default.
export const viewport = {
  themeColor: "#123f38"
};

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    // Used by any route that sets no title of its own -- the home page.
    default: defaultTitle,
    // Applied to routes that do, so the identification guides read as
    // "How to Identify a First Edition of Dune | FirstFinder". Splitting
    // default from template is what stops the home page becoming
    // "FirstFinder — ... | FirstFinder".
    template: "%s | FirstFinder",
  },
  description,
  openGraph: {
    title: defaultTitle,
    description,
    url: siteUrl,
    siteName: "FirstFinder",
    images: ["/firstfinder-mark-exact.png"],
  },
  twitter: {
    card: "summary",
    title: defaultTitle,
    description,
    images: ["/firstfinder-mark-exact.png"],
  },
};

export default function RootLayout({ children }) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html lang="en">
      <body className={`${fraunces.variable} ${caslonDisplay.variable} ${plexMono.variable}`}>
        {children}
        <IOSAppSheet />
        <ServiceWorkerRegistrar />
        {/* Before GoogleAnalytics on purpose: effects run in tree order, so
            AnalyticsUser's user_id reaches the dataLayer ahead of GA's config
            and the first page_view of a signed-in visit carries it. */}
        {gaId && <AnalyticsUser />}
        {gaId && <GoogleAnalytics gaId={gaId} />}
      </body>
    </html>
  );
}
