import { Bricolage_Grotesque, Figtree, Geist_Mono, Onest } from "next/font/google";

export const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

export const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-figtree",
  display: "swap",
});

/** Neither Figtree nor Bricolage has Cyrillic glyphs, so Onest covers them. */
export const onest = Onest({
  subsets: ["cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-onest",
  display: "swap",
});

export const geistMono = Geist_Mono({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-geist-mono",
  display: "swap",
});

const primaryFamily = (fontFamily: string) => fontFamily.split(",")[0];

/** Font stacks where Latin text uses the brand fonts and Cyrillic falls through to Onest. */
export const fontStacks = {
  "--font-figtree": `${primaryFamily(figtree.style.fontFamily)}, ${onest.style.fontFamily}`,
  "--font-bricolage": `${primaryFamily(bricolage.style.fontFamily)}, ${onest.style.fontFamily}`,
} as React.CSSProperties;
