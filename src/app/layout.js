import LayoutClient from "@/components/LayoutClient";
import "./globals.css";

export const metadata = {
  title: "Fitenss Coach",
  description: "Your Personal AI Fitness Coach",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-black text-white">
        <LayoutClient>
          {children}
        </LayoutClient>
      </body>
    </html>
  );
}
