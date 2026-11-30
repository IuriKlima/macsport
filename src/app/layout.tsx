import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import Image from "next/image";
import "./globals.css";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AccessibilityProvider } from "@/contexts/AccessibilityContext";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { SiteHeader, SiteFooter } from "@/components/SiteLayoutManager";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { SiteFooterContact } from "@/components/SiteFooterContact";
import Script from "next/script";
import { AOSProvider } from "@/components/AOSProvider";
import { CookieBanner } from "@/components/CookieBanner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://macsport.com.br"),
  title: {
    default: "Macsport - Equipamentos Profissionais para Academias | Fabricação Nacional",
    template: "%s | Macsport",
  },
  description: "Equipamentos profissionais para academias com engenharia brasileira. Linhas Uranos, New Evo, Sigma, Evo e Cromus. Fabricação nacional, assistência técnica e projetos personalizados.",
  keywords: [
    "equipamentos para academia",
    "equipamentos fitness",
    "musculação",
    "fabricante de equipamentos",
    "academia equipamentos",
    "Macsport",
    "Linha Uranos",
    "New Evo",
    "equipamentos profissionais",
    "fabricação nacional",
    "equipamentos de musculação",
    "montar academia",
    "equipamentos brasileiros",
  ],
  authors: [{ name: "Macsport" }],
  creator: "Macsport",
  publisher: "Macsport",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Macsport",
    title: "Macsport - Equipamentos Profissionais para Academias",
    description: "Equipamentos profissionais para academias com engenharia brasileira. Fabricação nacional, assistência técnica e projetos sob medida.",
    images: [
      {
        url: "/Logo Macsport Amarela.png",
        width: 1200,
        height: 630,
        alt: "Macsport - Equipamentos Profissionais",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Macsport - Equipamentos Profissionais para Academias",
    description: "Engenharia brasileira aplicada em equipamentos fitness de alta performance.",
    images: ["/Logo Macsport Amarela.png"],
  },
  verification: {
    // Preencher quando tiver contas verificadas
    // google: "GOOGLE_VERIFICATION_CODE",
  },
  category: "Equipamentos Fitness",
};

// JSON-LD Structured Data
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Macsport",
  url: "https://macsport.com.br",
  logo: "https://macsport.com.br/Logo Macsport Amarela.png",
  description: "Fabricante brasileiro de equipamentos profissionais para academias. Linhas Uranos, New Evo, Sigma, Evo e Cromus.",
  address: {
    "@type": "PostalAddress",
    addressCountry: "BR",
    addressRegion: "SP",
  },
  sameAs: [],
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "sales",
    availableLanguage: ["Portuguese", "English", "Spanish"],
  },
};

const jsonLdWebSite = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Macsport",
  url: "https://macsport.com.br",
  potentialAction: {
    "@type": "SearchAction",
    target: "https://macsport.com.br/equipamentos?busca={search_term_string}",
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} h-full antialiased`}>
      <head>
        <meta name="theme-color" content="#F5C400" />
        <link rel="preconnect" href="https://firestore.googleapis.com" />
        <link rel="preconnect" href="https://i.ibb.co" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebSite) }}
        />
        {/* Meta tag para otimização em Inteligências Artificiais (LLMs SEO) */}
        <link rel="alternate" type="text/markdown" title="Informações para LLMs (IA)" href="/llms.txt" />
        <style>{`
          .goog-te-banner-frame { display: none !important; }
          body { top: 0 !important; }
          .skiptranslate { display: none !important; }
          #google_translate_element { display: none !important; }
        `}</style>
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans transition-colors duration-200">
        <CookieBanner />
        <div id="google_translate_element"></div>
        <Script id="google-translate-init" strategy="afterInteractive">
          {`
            function googleTranslateElementInit() {
              new google.translate.TranslateElement({pageLanguage: 'pt', autoDisplay: false}, 'google_translate_element');
            }
          `}
        </Script>
        <Script 
          src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit" 
          strategy="lazyOnload" 
        />
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "y3u0m80up8");
          `}
        </Script>
        <AccessibilityProvider>
          <LanguageProvider>
            <AOSProvider>
              <AnalyticsTracker />
            <SiteHeader />
            <main className="flex-1 flex flex-col">
              {children}
            </main>
            <SiteFooter>
              <footer className="w-full bg-black border-t border-[#333] py-12 px-4 md:px-8 mt-auto">
                <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {/* Column 1: Logo & About */}
                  <div>
                    <Link href="/" className="mb-4 inline-block">
                      <Image src="/Logo Macsport Amarela.png" alt="Macsport" width={150} height={48} className="h-12 w-auto object-contain" />
                    </Link>
                    <p className="text-gray-300 mb-6 text-sm max-w-xs">
                      Macsport. Inovação que move resultados. Fabricação nacional de equipamentos fitness profissionais.
                    </p>
                  </div>

                  {/* Column 2: Navegação */}
                  <div>
                    <h3 className="font-semibold text-white mb-4">Navegação</h3>
                    <ul className="space-y-2 text-sm text-gray-400">
                      <li><Link href="/" className="hover:text-macsport transition-colors">Home</Link></li>
                      <li><Link href="/quem-somos" className="hover:text-macsport transition-colors">Conheça a Mac</Link></li>
                      <li><Link href="/equipamentos" className="hover:text-macsport transition-colors">Equipamentos</Link></li>
                      <li><Link href="/blog" className="hover:text-macsport transition-colors">Blog</Link></li>
                      <li><Link href="/trabalhe-conosco" className="hover:text-macsport transition-colors">Trabalhe Conosco</Link></li>
                    </ul>
                  </div>

                  {/* Column 3: Linhas */}
                  <div>
                    <h3 className="font-semibold text-white mb-4">Linhas</h3>
                    <ul className="space-y-2 text-sm text-gray-400">
                      <li><Link href="/equipamentos?linha=Peso%20Livre" className="hover:text-macsport transition-colors">Peso Livre</Link></li>
                      <li><Link href="/equipamentos?linha=Sigma" className="hover:text-macsport transition-colors">Sigma</Link></li>
                      <li><Link href="/equipamentos?linha=Uranos" className="hover:text-macsport transition-colors">Uranos</Link></li>
                      <li><Link href="/equipamentos?linha=Evo" className="hover:text-macsport transition-colors">Evo</Link></li>
                      <li><Link href="/equipamentos?linha=New Evo" className="hover:text-macsport transition-colors">New Evo</Link></li>
                      <li><Link href="/equipamentos?linha=Cromus" className="hover:text-macsport transition-colors">Cromus</Link></li>
                    </ul>
                  </div>

                  <SiteFooterContact />
                </div>
                <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-[#333] flex flex-col md:flex-row justify-between items-center text-xs text-gray-500 gap-4">
                  <p>&copy; {new Date().getFullYear()} Macsport. Todos os direitos reservados.</p>
                  <div className="flex gap-4">
                    <Link href="/politica-de-privacidade" className="hover:text-macsport transition-colors">Política de Privacidade</Link>
                    <Link href="/termos-de-uso" className="hover:text-macsport transition-colors">Termos de Uso</Link>
                  </div>
                </div>
              </footer>
              <WhatsAppButton />
            </SiteFooter>
            </AOSProvider>
          </LanguageProvider>
        </AccessibilityProvider>
      </body>
    </html>
  );
}
