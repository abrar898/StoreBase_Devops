import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "StoreBase - Self-Hosted Cloud Storage",
  description: "Secure, self-hosted cloud file storage system with distributed web access. Upload, manage, and share your files from anywhere.",
  keywords: ["cloud storage", "file storage", "self-hosted", "file sharing", "secure storage"],
  authors: [{ name: "StoreBase Team" }],
  openGraph: {
    title: "StoreBase - Self-Hosted Cloud Storage",
    description: "Secure, self-hosted cloud file storage system",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable} style={{ width: '100%' }}>
      <body className={`${inter.className} w-full min-h-screen`} style={{ width: '100%', minWidth: '100vw' }} suppressHydrationWarning={true}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'rgb(30, 41, 59)',
              color: 'rgb(248, 250, 252)',
              border: '1px solid rgb(51, 65, 85)',
              borderRadius: '12px',
              padding: '12px 16px',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: 'white',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: 'white',
              },
            },
          }}
        />
      </body>
    </html>
  );
}
