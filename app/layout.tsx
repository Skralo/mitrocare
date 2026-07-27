import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mitrocare — predaja materialov",
  description: "Varna in preprosta predaja fotografij in videoposnetkov.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="sl">
      <body>{children}</body>
    </html>
  );
}
