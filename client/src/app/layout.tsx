import type { Metadata } from "next";
import { MillingFont, BrookFont, NewEdgeFont } from "@/atoms/text";
import Menu from "@/components/Menu";
import SiteFooter from "@/components/SiteFooter";
import { EditorialNavigationProvider } from "@/components/Editorial/EditorialNavigationProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "CULTUREHUB",
  description:
    "A global art & technology community founded by SeoulArts & La MaMa.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${MillingFont.className} ${MillingFont.variable} ${BrookFont.variable} ${NewEdgeFont.variable} antialiased`}
      >
        <EditorialNavigationProvider>
          <Menu />
          <div className="pt-[61px]">{children}</div>
          <SiteFooter />
        </EditorialNavigationProvider>
      </body>
    </html>
  );
}
