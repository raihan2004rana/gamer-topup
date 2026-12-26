import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { getSiteSettings } from "@/lib/settings";
import { AppProvider } from "@/components/AppContext";
import { Navbar } from "@/components/Navbar";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { FloatingSupport } from "@/components/FloatingSupport";
import { InstallAppBanner } from "@/components/InstallAppBanner";
import { WelcomePopup } from "@/components/WelcomePopup";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Gamer Topup — Fast & Secure Game Top-Up",
  description:
    "Instant Free Fire Diamonds, Weekly/Monthly Memberships, PUBG Mobile UC, Mobile Legends Diamonds, Valorant VP & Gift Cards in BDT via bKash, Nagad, Rocket & Wallet.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Gamer Topup",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0000ff",
  width: "device-width",
  initialScale: 1,
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, settings] = await Promise.all([
    getCurrentUser().catch(() => null),
    getSiteSettings().catch(() => ({
      siteName: "Gamer Topup",
      announcementText:
        "Gamer Topup-এ স্বাগতম! বিকাশ, নগদ ও রকেটে ২৪/৭ ইনস্ট্যান্ট টপআপ — ১ ক্লিকে অর্ডার করতে এখনই ওয়ালেটে টাকা অ্যাড করুন। যেকোনো সাহায্যের জন্য Support-এ ক্লিক করুন।",
      announcementEnabled: true,
      bkashNumber: "01711-000001",
      bkashType: "Personal (Send Money)",
      nagadNumber: "01811-000002",
      nagadType: "Personal (Send Money)",
      rocketNumber: "01911-000003-8",
      rocketType: "Personal (Send Money)",
      whatsappUrl: "https://wa.me/8801711000001",
      telegramUrl: "https://t.me/gamertopupbd",
      supportEmail: "support@gamertopup.com",
      supportHours: "9:00 AM – 2:00 AM BST (Daily)",
      popupEnabled: true,
      popupImageUrl: "/images/hero_banner.jpg",
      popupMessage: "ফ্রি ডায়মন্ড ও স্পেশাল অফার পেতে আমাদের টেলিগ্রাম গ্রুপে যুক্ত হয়ে যান!",
      popupButtonText: "ক্লিক করুন",
      popupButtonUrl: "https://t.me/gamertopupbd",
    })),
  ]);

  const clientUser = user
    ? {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        walletBalance: user.walletBalance,
      }
    : null;

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bree+Serif&family=Inter:wght@400;500;600;700;800&family=Lato:wght@400;700;900&family=Noto+Serif+Bengali:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-screen flex-col bg-[#f5f7fb] font-sans text-[#1f2937] antialiased">
        <AppProvider
          initialUser={clientUser}
          initialSettings={{
            siteName: settings.siteName,
            announcementText: settings.announcementText,
            announcementEnabled: settings.announcementEnabled,
            bkashNumber: settings.bkashNumber,
            bkashType: settings.bkashType,
            nagadNumber: settings.nagadNumber,
            nagadType: settings.nagadType,
            rocketNumber: settings.rocketNumber,
            rocketType: settings.rocketType,
            whatsappUrl: settings.whatsappUrl,
            telegramUrl: settings.telegramUrl,
            supportEmail: settings.supportEmail,
            supportHours: settings.supportHours,
            popupEnabled: settings.popupEnabled,
            popupImageUrl: settings.popupImageUrl,
            popupMessage: settings.popupMessage,
            popupButtonText: settings.popupButtonText,
            popupButtonUrl: settings.popupButtonUrl,
          }}
        >
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <WelcomePopup />
          <InstallAppBanner />
          <FloatingSupport />
          <MobileBottomNav />
        </AppProvider>
      </body>
    </html>
  );
}
