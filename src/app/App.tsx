import { useEffect, useState } from 'react';
import { Toaster } from 'sonner';
import { ensureSeeded } from '@/database/seed/seedData';
import { AppRouter } from '@/app/router';
import { BrandLogo, DeveloperCredit } from '@/components/branding/BrandLogo';
import { BRAND } from '@/config/brand';

export function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    ensureSeeded(false)
      .then(() => {
        if (active) setReady(true);
      })
      .catch((err) => {
        console.error('Seed error:', err);
        if (active) setError('Could not initialise local IndexedDB storage. Please check browser privacy settings.');
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F7FA] p-6 text-center">
        <div className="max-w-md rounded-xl border border-[#DAE4EA] bg-white p-6 shadow-sm">
          <BrandLogo size="lg" className="justify-center mb-3" />
          <h1 className="font-display text-lg font-bold text-[#203344]">Storage Initialisation Error</h1>
          <p className="mt-2 text-sm text-[#526A7B]">{error}</p>
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#172B3C] text-white p-6">
        <BrandLogo size="xl" />
        <h1 className="mt-4 font-display text-[22px] font-bold tracking-tight">{BRAND.shortName}</h1>
        <p className="mt-1 text-[13px] text-[#A8C4D4]">{BRAND.tagline}</p>
        <div className="mt-6 h-1 w-44 overflow-hidden rounded-full bg-white/15">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#70D6DC]" />
        </div>
        <p className="mt-3 text-[11px] text-[#8AA6BA]">Initialising local operations database...</p>
        <div className="mt-8">
          <DeveloperCredit inverted compact />
        </div>
      </div>
    );
  }

  return (
    <>
      <AppRouter />
      <Toaster position="top-right" richColors closeButton />
    </>
  );
}
export default App;
