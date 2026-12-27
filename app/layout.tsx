import IntlProvider from "@/components/IntlProvider";
import { getMessages, getRequestLocale } from "@/i18n/server";
import ClientOnly from "@/components/ClientOnly";
import Footer from "@/components/Footer";
import NavigationProgress from "@/components/NavigationProgress";
import ToastContainerBar from "@/components/ToastContainerBar";
import Navbar from "@/components/navbar/Navbar";
import dynamicImport from "next/dynamic";
import { Nunito } from "next/font/google";
import "../styles/globals.css";
import getCurrentUser from "./actions/getCurrentUser";

const TravelChatbot = dynamicImport(() => import("@/components/TravelChatbot"), {
  ssr: false,
});
const FindoraModal = dynamicImport(
  () => import("@/components/models/FindoraModal"),
  { ssr: false }
);
const LoginModal = dynamicImport(
  () => import("@/components/models/LoginModal"),
  { ssr: false }
);
const RegisterModal = dynamicImport(
  () => import("@/components/models/RegisterModal"),
  { ssr: false }
);
const RentModal = dynamicImport(
  () => import("@/components/models/RentModal"),
  { ssr: false }
);
const SearchModal = dynamicImport(
  () => import("@/components/models/SearchModal"),
  { ssr: false }
);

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
            className="pointer-events-none select-none fixed inset-x-0 top-20 bottom-0 z-0 flex items-center justify-center overflow-hidden"
          >
            <img
              src="/euphoria-bg.jpg"
              alt=""
              loading="lazy"
              decoding="async"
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
          <div className="relative z-[1] pb-20 pt-20">{children}</div>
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
