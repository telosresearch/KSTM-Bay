import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], weight: ["200", "300", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "KSTM Bay",
  description:
    "Post your car, get competing mod renders and quotes from verified shops in India and Germany.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Theme: ?theme=light|dark sets it, then it is remembered. Runs before paint so there is no flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var q=new URLSearchParams(location.search).get("theme");if(q)localStorage.setItem("kstm-theme",q);var t=q||localStorage.getItem("kstm-theme")||"",c=document.documentElement.classList,L=["light","champagne","glacier","gulf","sage","silverstone","riviera","lilac","rose","steel","eucalyptus","platinum","seafoam","arctic","fog","pearl","sportgrey","sportsilver","copperlight","ivory","ivorylight","silver","silverlight","snow","snowlight","porcelain","mist","chalk","frost","aquamist","cloud","cream","creamlight","gray","graylight","bronzelight","terracottalight","slate","slatepurple","slateblack","slatematte","slateplum","slatemetblack","slatewarmpurple","slaterichblack","slateplum2k","slatemetblack2k","slatesrplum","slatesrmetblack","slatesrblue","slatesrred","slatesrteal","slatelight","titanium","titaniumlight"],S=["champagne","glacier","gulf","racing","midnight","bordeaux","sage","silverstone","riviera","lilac","rose","steel","eucalyptus","platinum","seafoam","arctic","fog","pearl","sportgrey","sportsilver","copper","copperlight","ivory","ivorylight","silver","silverlight","snow","snowlight","cream","creamlight","gray","graylight","bronze","bronzelight","terracotta","terracottalight","rosegold","amber","gunmetal","slate","slatepurple","slateblack","slatematte","slateplum","slatemetblack","slatewarmpurple","slaterichblack","slateplum2k","slatemetblack2k","slatesrplum","slatesrmetblack","slatesrblue","slatesrred","slatesrteal","slatelight","titanium","titaniumlight","charcoal","graphite","carbon","gunmetalblue","gunmetalwarm","smoke","onyx","anthracite","tungsten","nardo","midnightgun","olivegun","matteblack","basalt","pewter","stormgrey","espresso","obsidian","lead","porcelain","mist","chalk","frost","aquamist","cloud"];if(L.indexOf(t)>=0)c.add("light");if(t&&t!=="light"&&t!=="dark")c.add("theme-"+t,"plate-theme");if(S.indexOf(t)>=0)c.add("studio")}catch(e){}`,
          }}
        />
      </head>
      <body className={`${inter.variable} ${jetbrains.variable} ${outfit.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
