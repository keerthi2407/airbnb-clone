import IntlProvider from "@/components/IntlProvider";
import { getMessages, getRequestLocale } from "@/i18n/server";
import ClientOnly from "@/components/ClientOnly";
import Footer from "@/components/Footer";
import NavigationProgress from "@/components/NavigationProgress";
import ToastContainerBar from "@/components/ToastContainerBar";
import TravelChatbot from "@/components/TravelChatbot";
import FindoraModal from "@/components/models/FindoraModal";
import LoginModal from "@/components/models/LoginModal";
import RegisterModal from "@/components/models/RegisterModal";
import RentModal from "@/components/models/RentModal";
import SearchModal from "@/components/models/SearchModal";
import Navbar from "@/components/navbar/Navbar";
import { Nunito } from "next/font/google";
import "../styles/globals.css";
import getCurrentUser from "./actions/getCurrentUser";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Euphoria - Escape. Explore. Embrace.",
  description: "Euphoria — Book unique stays and experiences",
  icons: "/favicon.png?v=4",
};

const font = Nunito({
  subsets: ["latin"],
});

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const currentUser = await getCurrentUser();
  const locale = getRequestLocale();
  const messages = getMessages(locale);

  return (
    <html lang={locale}>
      <body className={font.className}>
        <IntlProvider locale={locale} messages={messages}>
          <div
            aria-hidden="true"
            className="pointer-events-none select-none fixed inset-x-0 top-28 bottom-0 z-0 flex items-center justify-center overflow-hidden"
          >
            <img
              src="/euphoria-bg.jpg"
              alt=""
              className="w-[90vw] max-w-4xl h-auto object-contain opacity-[0.12]"
            />
          </div>
          <ClientOnly>
            <NavigationProgress />
            <ToastContainerBar />
            <SearchModal />
            <FindoraModal currentUser={currentUser} />
            <RegisterModal />
            <LoginModal />
            <RentModal />
            <Navbar currentUser={currentUser} />
          </ClientOnly>
          <div className="relative z-[1] pb-20 pt-28">{children}</div>
          <div className="relative z-[1]">
            <Footer />
          </div>
          <ClientOnly>
            <TravelChatbot />
          </ClientOnly>
        </IntlProvider>
      </body>
    </html>
  );
}
