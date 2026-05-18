import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "mapbox-gl/dist/mapbox-gl.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TrailScout WA | Washington State Trail Finder",
  description: "Discover thousands of miles of hiking, biking, and multi-use trails in Washington State. Explore interactive 3D maps and filter by distance.",
  keywords: ["Washington State", "Trails", "Hiking", "Biking", "Map", "Outdoor Discovery", "Pacific Northwest"],
  icons: {
    icon: [
      { url: '/favicon/favicon.ico' },
      { url: '/favicon/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/favicon/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: [
      { url: '/favicon/apple-touch-icon.png' },
    ],
  },
  manifest: '/favicon/site.webmanifest',
  other: {
    "google-adsense-account": "ca-pub-2952533015535206"
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          type="module" 
          dangerouslySetInnerHTML={{ __html: `
            import { initializeApp } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-app.js";
            import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-analytics.js";
            
            const firebaseConfig = {
              apiKey: "${process.env.NEXT_PUBLIC_FIREBASE_API_KEY}",
              authDomain: "henry-personal-projects.firebaseapp.com",
              projectId: "henry-personal-projects",
              storageBucket: "henry-personal-projects.firebasestorage.app",
              messagingSenderId: "1031914085338",
              appId: "1:1031914085338:web:7852789d8d80e52ff53ee3",
              measurementId: "G-JLLKZS9J91"
            };

            const app = initializeApp(firebaseConfig);
            const analytics = getAnalytics(app);
          `}}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
