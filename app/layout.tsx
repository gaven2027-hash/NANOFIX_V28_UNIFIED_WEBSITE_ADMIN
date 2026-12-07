import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

const GOOGLE_ADS_ID = "AW-17953055869";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.nanofixsg.com"),
  title: "Waterproofing Singapore | PU Injection & No-Hacking Repair | NANOFIX",
  description:
    "Top-rated waterproofing contractor in Singapore. Expert in PU injection, no-hacking leak repair, and nano grouting. BCA registered, 2+ years warranty, free inspection.",
  keywords: [
    "Waterproofing Singapore",
    "PU Injection Singapore",
    "No Hacking Waterproofing",
    "Water Leak Repair",
    "Toilet Leakage",
    "Ceiling Leak HDB",
    "Leak Detection Singapore"
  ],
  alternates: {
    canonical: "/",
    languages: {
      "en-SG": "/en",
      "zh-SG": "/zh",
      "x-default": "/"
    }
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "NANOFIX",
    title: "NANOFIX Singapore - Expert No-Hacking Waterproofing",
    description: "Stop water leaks in 2 hours without hacking. Specialized in PU Injection and Nano Technology.",
    images: ["/assets/images/home_sg_brand_hero.webp"]
  },
  robots: {
    index: true,
    follow: true
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" }
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.nanofixsg.com";
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: "NANOFIX",
        url: siteUrl,
        logo: `${siteUrl}/icon.png`,
        image: `${siteUrl}/assets/images/home_sg_brand_hero.webp`,
        telephone: "+65 80387877",
        email: "info@nanofixsg.com",
        sameAs: [
          "https://www.facebook.com/profile.php?id=61583960398460",
          "https://www.instagram.com/nanofixsg",
          "https://www.tiktok.com/@nanofixsg",
          "https://www.youtube.com/@nanofixsg"
        ]
      },
      {
        "@type": ["LocalBusiness", "HomeAndConstructionBusiness"],
        "@id": `${siteUrl}/#localbusiness`,
        name: "NANOFIX Singapore",
        alternateName: "NANOFIX",
        url: siteUrl,
        logo: `${siteUrl}/icon.png`,
        image: `${siteUrl}/assets/images/home_sg_brand_hero.webp`,
        description:
          "Singapore leak detection, no-hacking leak repair and waterproofing specialist for HDB, condominium and commercial properties.",
        telephone: "+65 80387877",
        email: "info@nanofixsg.com",
        address: {
          "@type": "PostalAddress",
          addressCountry: "SG",
          addressLocality: "Singapore"
        },
        areaServed: {
          "@type": "Country",
          name: "Singapore"
        },
        priceRange: "$$",
        parentOrganization: {
          "@id": `${siteUrl}/#organization`
        }
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "NANOFIX",
        inLanguage: "en-SG",
        publisher: {
          "@id": `${siteUrl}/#organization`
        }
      },
      {
        "@type": "Service",
        "@id": `${siteUrl}/#leak-detection-service`,
        name: "Leak Detection and No-Hacking Waterproofing Repair in Singapore",
        serviceType: [
          "Leak Detection",
          "No-Hacking Leak Repair",
          "PU Injection",
          "Waterproofing Works",
          "Ceiling Leak Repair",
          "Toilet Leak Repair"
        ],
        provider: {
          "@id": `${siteUrl}/#localbusiness`
        },
        areaServed: {
          "@type": "Country",
          name: "Singapore"
        },
        audience: {
          "@type": "Audience",
          audienceType: "Homeowners, facility managers, commercial property owners and industrial property managers in Singapore"
        }
      }
    ]
  };

  return (
    <html lang="en-SG">
      <head>
        <link rel="preload" as="image" href="/assets/images/team_on_site_premium.webp" fetchPriority="high" />
        <link rel="preload" href="/vendor/nanofix-icons.css" as="style" />
        <link rel="stylesheet" href="/vendor/nanofix-icons.css" />
        <link rel="alternate" hrefLang="en-sg" href={`${siteUrl}/en`} />
        <link rel="alternate" hrefLang="zh-sg" href={`${siteUrl}/zh`} />
        <link rel="alternate" hrefLang="x-default" href={`${siteUrl}/`} />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body>
        <Script
          id="google-ads-gtag-loader"
          src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`}
          strategy="afterInteractive"
        />
        <Script
          id="google-ads-gtag-config"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GOOGLE_ADS_ID}');
            `
          }}
        />
        {children}
        <script src="/nanofix-phone-country-splitter.js" defer />
        <Script
          id="nanofix-whatsapp-ads-conversion"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                if (window.location.hostname !== 'www.nanofixsg.com' &&
                    window.location.hostname !== 'nanofixsg.com') return;
                if (window.nanofixWhatsAppAdsTrackingInstalled) return;
                window.nanofixWhatsAppAdsTrackingInstalled = true;
                document.addEventListener('click', function (e) {
                  try {
                    if (!(e.target instanceof Element)) return;
                    var el = e.target.closest('a, button, [role="button"]');
                    if (!el || !el.closest('main.nanofix-route-safe')) return;
                    var href = (el.getAttribute('href') || '').toLowerCase();
                    var text = (el.innerText || el.getAttribute('aria-label') || '').toLowerCase();
                    var cls = (el.className && typeof el.className === 'string' ? el.className : '').toLowerCase();
                    var onclickAttr = (el.getAttribute('onclick') || '').toLowerCase();

                    var isWhatsApp = href.includes('wa.me') || href.includes('whatsapp') ||
                      onclickAttr.includes('wa.me') || onclickAttr.includes('whatsapp') ||
                      text.includes('whatsapp') || cls.includes('whatsapp');

                    if (isWhatsApp && typeof window.gtag === 'function') {
                      window.gtag('event', 'conversion', {
                        send_to: 'AW-17953055869/yYZoCMya6f8bEP3I1_BC',
                        transport_type: 'beacon'
                      });
                    }
                  } catch (_) {
                    // Tracking must never interrupt normal link navigation.
                  }
                }, { capture: true, passive: true });
              })();
            `
          }}
        />
      </body>
    </html>
  );
}
