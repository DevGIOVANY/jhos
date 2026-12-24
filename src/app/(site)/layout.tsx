import { Aurora } from "@/components/site/aurora";
import { FairyLights } from "@/components/site/fairy-lights";
import { InstallPrompt } from "@/components/site/install-prompt";
import { MusicPlayer, MusicProvider } from "@/components/site/music-player";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNav } from "@/components/site/site-nav";
import { Snowfall } from "@/components/site/snowfall";
import { StarBurstProvider } from "@/components/site/star-burst";
import { StarField } from "@/components/site/star-field";

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <StarBurstProvider>
      <MusicProvider>
        <div className="relative flex min-h-svh flex-col">
          <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
            <StarField />
            <Aurora />
            <Snowfall />
          </div>

          <SiteNav />
          <FairyLights className="-mt-3 opacity-85" />
          <main id="contenido" className="relative z-10 flex-1">
            {children}
          </main>
          <SiteFooter />
          <MusicPlayer />
          <InstallPrompt />
        </div>
      </MusicProvider>
    </StarBurstProvider>
  );
}
