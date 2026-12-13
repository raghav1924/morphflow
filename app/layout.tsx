import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MorphFlow — CSS View Transitions API & Shared-Element Studio",
  description:
    "Test native document.startViewTransition() shared-element morphs, audit duplicate view-transition-name collisions, and export CSS, React & Tailwind v4 code.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen font-sans antialiased selection:bg-blue-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
