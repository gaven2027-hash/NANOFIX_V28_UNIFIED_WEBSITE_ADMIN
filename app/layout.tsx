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
        <Script
          id="google-ads-gtag-config"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GOOGLE_ADS_ID}');
            `
          }}
        />
        <Script id="nanofix-quote-conversion" strategy="beforeInteractive">
          {`
            (function () {
              if (window.location.hostname !== 'www.nanofixsg.com' &&
                  window.location.hostname !== 'nanofixsg.com') return;
              if (window.__nanofixQuoteListenerAdded) return;
              window.__nanofixQuoteListenerAdded = true;
              const quoteLabel = 'AW-17953055869/awf2CMuvreccEP3I1_BC';
              const quoteAnchors = ['#get-free-quote-page', '#quote-submit-request', '#book-site-inspection', '#nanofix-lead-form', '#get-free-quote'];
              const quotePaths = ['/free-quote', '/free-leak-inspection-quote', '/free-quote/book-site-inspection'];
              function trackQuoteRequestConversion(redirectUrl) {
                let navigated = false;
                let timer;
                const done = function () {
                  if (navigated) return;
                  navigated = true;
                  if (timer !== undefined) clearTimeout(timer);
                  if (typeof redirectUrl === 'string' && redirectUrl) window.location.href = redirectUrl;
                };
                try {
                  if (typeof window.gtag === 'function') {
                    const params = { send_to: quoteLabel, transport_type: 'beacon' };
                    if (redirectUrl) {
                      params.event_callback = done;
                      timer = setTimeout(done, 800);
                    }
                    window.gtag('event', 'conversion', params);
                    console.log('NANOFIX 咨询报价转化已发送: ' + quoteLabel);
                  } else {
                    console.warn('window.gtag 未初始化，未能发送咨询报价转化');
                    done();
                  }
                } catch (error) {
                  console.warn('NANOFIX quote conversion tracking skipped', error);
                  done();
                }
              }
              window.trackQuoteRequestConversion = trackQuoteRequestConversion;
              document.addEventListener('click', function (e) {
                try {
                  if (!(e.target instanceof Element)) return;
                  const link = e.target.closest('a[href], button[data-track="quote"], [role="button"][data-track="quote"]');
                  if (!link || !link.closest('main.nanofix-route-safe')) return;
                  const href = link.getAttribute('href');
                  if (!href) {
                    if (link.getAttribute('data-track') === 'quote' &&
                        !link.closest('form') && link.getAttribute('type') !== 'submit') {
                      trackQuoteRequestConversion();
                    }
                    return;
                  }
                  const url = new URL(href, window.location.href);
                  if (url.hostname !== 'www.nanofixsg.com' && url.hostname !== 'nanofixsg.com') return;
                  if (url.protocol !== 'https:' && url.protocol !== 'http:') return;
                  const segments = url.pathname.split('/').filter(Boolean);
                  if (segments[0] === 'en' || segments[0] === 'zh') segments.shift();
                  const path = '/' + segments.join('/');
                  if (!quoteAnchors.includes(url.hash) && (url.hash || !quotePaths.includes(path))) return;
                  const current = new URL(window.location.href);
                  const crossPage = url.origin !== current.origin ||
                    url.pathname !== current.pathname || url.search !== current.search;
                  const target = (link.getAttribute('target') || '').toLowerCase();
                  if (crossPage && (!target || target === '_self') && !link.hasAttribute('download') &&
                      !e.defaultPrevented && e.cancelable && e.button === 0 &&
                      !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    trackQuoteRequestConversion(url.href);
                  } else {
                    trackQuoteRequestConversion();
                  }
                } catch (error) {
                  console.warn('NANOFIX quote click tracking skipped', error);
                }
              }, true);
            })();
          `}
        </Script>
        <Script
          id="google-ads-gtag-loader"
          src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`}
          strategy="beforeInteractive"
        />
      </head>
      <body>
        {children}
        <script src="/nanofix-phone-country-splitter.js" defer />
        <Script id="nanofix-wa-conversion" strategy="afterInteractive">
          {`
            (function () {
              if (window.location.hostname !== 'www.nanofixsg.com' &&
                  window.location.hostname !== 'nanofixsg.com') return;
              if (window.__nanofixWaListenerAdded) return;
              window.__nanofixWaListenerAdded = true;
              document.addEventListener('click', function (e) {
                try {
                  if (!(e.target instanceof Element)) return;
                  var link = e.target.closest('a[href*="wa.me"], a[href*="whatsapp.com"], a[href*="whatsapp://"]');
                  if (link && typeof window.gtag === 'function') {
                    window.gtag('event', 'conversion', {
                      'send_to': 'AW-17953055869/yYZoCMya6f8bEP3I1_BC',
                      'transport_type': 'beacon'
                    });
                    console.log('✅ NANOFIX WhatsApp 转化已发送');
                  }
                } catch (_) {
                  // Tracking must never interrupt normal link navigation.
                }
              }, { capture: true, passive: true });
            })();
          `}
        </Script>
      </body>
    </html>
  );
}
