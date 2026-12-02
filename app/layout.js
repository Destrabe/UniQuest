import { Inter } from "next/font/google";
import "./globals.css";
import Header from "../components/header";
import Footer from "../components/footer";
import CompareFloatingBar from "../components/compareFloatingBar";
import { AuthProvider } from "../context/authContext";
import { CompareProvider } from "../context/compareContext";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
});

export const metadata = {
  title: "UniQuest",
  description:
    "Descubre, evalúa y comparte tu experiencia sobre los docentes de tu universidad con total anonimato.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={inter.variable}>
      <body className="font-sans antialiased bg-white text-slate-900 min-h-screen flex flex-col">
        <AuthProvider>
          <CompareProvider>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <CompareFloatingBar />
          </CompareProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
