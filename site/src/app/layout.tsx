import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { Navbar } from "@/components/layout/Navbar";
import { FloatingCTA } from "@/components/ui/FloatingCTA";
import { SITE, SITE_URL } from "@/lib/seo";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Médium voyant à La Réunion, Sainte-Clotilde | Jocelyn Amir",
    template: "%s | Jocelyn Amir",
  },
  description:
    "Jocelyn Amir, médium voyant à La Réunion depuis 1994 : clairvoyance, clairaudience, tirage de cartes. Au cabinet à Sainte-Clotilde ou à distance.",
  applicationName: "Jocelyn Amir",
  authors: [{ name: "Jocelyn Amir" }],
  openGraph: {
    siteName: "Jocelyn Amir, médium voyant",
    locale: "fr_FR",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  verification: {
    google: "HFGFzkgBPfMmi7dmhRP4CbN4l3SmJTBSS5M9RGTSJCM",
  },
};

// Fiche entreprise pour Google et les moteurs de reponse (IA). Pas de note
// moyenne auto-attribuee (ignoree par Google, risque de penalite).
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": `${SITE_URL}/#entreprise`,
      name: "Jocelyn Amir, médium voyant",
      description:
        "Médium voyant à La Réunion depuis 1994. Clairvoyance, clairaudience, tirage de cartes et voyance sur photo ou document. Consultations au cabinet à Sainte-Clotilde (Saint-Denis) ou à distance par téléphone et visio. Coaching de vie.",
      url: SITE_URL,
      image: `${SITE_URL}/opengraph-image.jpg`,
      logo: `${SITE_URL}/apple-touch-icon.png`,
      telephone: SITE.telephoneE164,
      priceRange: "85 € à 120 €",
      currenciesAccepted: "EUR",
      paymentAccepted: "Carte bancaire",
      address: {
        "@type": "PostalAddress",
        addressLocality: `${SITE.quartier}, ${SITE.ville}`,
        postalCode: SITE.codePostal,
        addressRegion: SITE.region,
        addressCountry: "RE",
      },
      areaServed: [
        { "@type": "AdministrativeArea", name: "La Réunion" },
        { "@type": "City", name: "Saint-Denis" },
        { "@type": "Place", name: "Sainte-Clotilde" },
        { "@type": "Country", name: "Maurice" },
        { "@type": "Country", name: "France" },
      ],
      founder: { "@id": `${SITE_URL}/#jocelyn` },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Consultations de voyance",
        itemListElement: [
          {
            "@type": "Offer",
            price: "120",
            priceCurrency: "EUR",
            url: `${SITE_URL}/reserver/au-cabinet`,
            itemOffered: {
              "@type": "Service",
              name: "Consultation de voyance d'une heure, au cabinet ou à distance",
            },
          },
          {
            "@type": "Offer",
            price: "85",
            priceCurrency: "EUR",
            url: `${SITE_URL}/reserver/a-distance`,
            itemOffered: {
              "@type": "Service",
              name: "Consultation de voyance de 30 minutes par téléphone",
            },
          },
        ],
      },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#jocelyn`,
      name: "Jocelyn Amir",
      jobTitle: "Médium voyant et coach de vie",
      url: `${SITE_URL}/a-propos`,
      image: `${SITE_URL}/images/jocelyn-portrait.jpg`,
      knowsAbout: ["Voyance", "Clairvoyance", "Clairaudience", "Tirage de cartes", "Coaching de vie"],
      worksFor: { "@id": `${SITE_URL}/#entreprise` },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#site`,
      url: SITE_URL,
      name: "Jocelyn Amir, médium voyant à La Réunion",
      inLanguage: "fr-FR",
      publisher: { "@id": `${SITE_URL}/#entreprise` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${cormorant.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ivoire text-encre">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        <SmoothScroll />
        <Navbar />
        {children}
        <FloatingCTA />
      </body>
    </html>
  );
}
