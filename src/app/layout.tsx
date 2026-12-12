import type { Metadata } from 'next';
import Script from 'next/script';
import '../index.css';

export const metadata: Metadata = {
  title: 'Beacon Trust Banking',
  description: 'Secure, reliable digital banking for everyone.',
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <Script id="tawk-to-live-chat" strategy="afterInteractive">
          {`var Tawk_API=Tawk_API||{}, Tawk_LoadStart=new Date();
            (function(){
              var s1=document.createElement("script"),s0=document.getElementsByTagName("script")[0];
              s1.async=true;
              s1.src='https://embed.tawk.to/6a5d4115006f4e1d45f20dae/1jtu4cf9b';
              s1.charset='UTF-8';
              s1.setAttribute('crossorigin','*');
              s0.parentNode.insertBefore(s1,s0);
            })();`}
        </Script>
      </body>
    </html>
  );
}
