'use client';

import dynamic from 'next/dynamic';

const BeaconTrustApp = dynamic(() => import('../NextApp'), {
  ssr: false,
  loading: () => <div className="min-h-screen bg-slate-50" />,
});

export default function HomePage() {
  return <BeaconTrustApp />;
}
