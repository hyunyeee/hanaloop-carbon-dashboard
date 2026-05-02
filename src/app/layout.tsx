import type { Metadata } from "next";
import { pretendard } from "@/styles/font";
import "./globals.css";

export const metadata: Metadata = {
  title: "하나루프 과제 - 오현의",
  description: "하나루프 과제 탄소 대시보드",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${pretendard.variable} h-full min-h-screen`}>
      <body
        className={`${pretendard.className} h-full min-h-screen w-full overflow-auto text-black`}
      >
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
