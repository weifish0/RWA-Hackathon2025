import './globals.css';
import { Providers } from './providers';

export const metadata = {
  title: '綠能共享平台 - P2P Energy Trading',
  description: '基於區塊鏈與IoT的P2P潔淨能源交易平台',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-TW">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

