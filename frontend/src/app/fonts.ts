import {
  Cormorant_Garamond,
  Fraunces,
  Inter,
  Libre_Baskerville,
  Manrope,
  Noto_Kufi_Arabic,
  Source_Serif_4,
} from "next/font/google";

/* Website type, from the design (Figma "Final design V2"): Manrope for text and
   controls, Source Serif 4 for headings, Cormorant Garamond italic for the gold
   accent words, Inter for the footer, and Libre Baskerville for a few titles.
   Manrope, Source Serif 4 and Cormorant also cover Cyrillic for the Bulgarian site. */

export const manrope = Manrope({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-manrope",
  display: "swap",
});

export const sourceSerif = Source_Serif_4({
  subsets: ["latin", "latin-ext", "cyrillic"],
  style: ["normal", "italic"],
  variable: "--font-source-serif",
  display: "swap",
});

export const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["500", "600"],
  style: ["italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const inter = Inter({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

export const libreBaskerville = Libre_Baskerville({
  subsets: ["latin", "latin-ext"],
  variable: "--font-libre-baskerville",
  display: "swap",
});

/* The admin (/admin) keeps its own type. */
export const fraunces = Fraunces({
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  variable: "--font-fraunces",
  display: "swap",
});

/** Fallback for Arabic glyphs; only downloaded when Arabic text is rendered. */
export const notoKufiArabic = Noto_Kufi_Arabic({
  subsets: ["arabic"],
  variable: "--font-arabic",
  display: "swap",
  preload: false,
});

export const fontVariables = [manrope, sourceSerif, cormorant, inter, libreBaskerville, notoKufiArabic]
  .map((font) => font.variable)
  .join(" ");
