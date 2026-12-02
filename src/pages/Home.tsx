import { TrustMetrics } from '@/components/home/TrustMetrics';
import { ProblemSection } from '@/components/home/ProblemSection';
import { PlatformOverview } from '@/components/home/PlatformOverview';
import { DirectBookingSection } from '@/components/home/DirectBookingSection';
import { IntegrationsSection } from '@/components/home/IntegrationsSection';
import Reviews from '@/components/home/Reviews';
import { OtaConnected } from '@/components/home/OtaConnected';
import InfiniteScrollHero from '@/components/hero/InfiniteScrollHero';
// import TrialComp from '@/components/trialComp/TrialComp';
// import { MissionReveal } from '@/components/about/MissionReveal';
import { AboutCTA } from '@/components/about';
import DashboardMockupCMSNew from '@/components/ui/DashboardMockupCMSNew';
// import LogoGrid from '@/components/home/LogoGrid';
import ChannelDistributionNetwork from '@/components/home/ChannelDistributionNetwork.tsx';
// import { Meteors } from '@/components/ui/meteors';
import { Floating3DParticles } from '@/components/ui/floating-3d-particles';
import SparklesPreview from '@/components/sparkles-demo';
import VortexDemo from '@/components/vortex-demo';

export function Home() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-canvas">
      <main>
        {/* Hero */}
        <section data-header-bg="#080808">
          <InfiniteScrollHero />
        </section>

        {/* <section data-header-bg="#ffffff" data-header-bg-dark="#05152D">
          <LogoGrid />
        </section> */}

        {/* CMS Dashboard */}
        <section data-header-bg="#ffffff">
          <DashboardMockupCMSNew />
        </section>

        <section data-header-bg="#ffffff">
          <ChannelDistributionNetwork />
        </section>

        {/* Trial */}
        {/* <section data-header-bg="#05152D">
          <TrialComp />
        </section> */}

        {/* About and product sections */}
        {/* <section data-header-bg="#05152D">
          <MissionReveal />
        </section> */}

        <section data-header-bg="#05152D">
          <OtaConnected />
        </section>

        {/* <section data-header-bg="#ffffff">
          <TrustMetrics />
        </section> */}

        <section data-header-bg="#ffffff">
          <ProblemSection />
        </section>

        <section data-header-bg="#ffffff">
          <PlatformOverview />
        </section>

        <section data-header-bg="#ffffff">
          <DirectBookingSection />
        </section>

        <section data-header-bg="#ffffff">
          <IntegrationsSection />
        </section>

        <section data-header-bg="#05152D">
          <Reviews />
        </section>

        <section data-header-bg="#ffffff">
          <AboutCTA />
        </section>

        {/* <section data-header-bg="#080808">
          <div className="relative flex h-[500px] w-full items-center justify-center overflow-hidden rounded-lg border">
            <Floating3DParticles color="#080808" quantity={400} />
            <div className="relative z-50 text-center">
              <h2 className="text-5xl text-red-500 font-bold">Build Something Magical</h2>
            </div>
          </div>
        </section> */}

        <section data-header-bg="#080808">
          <VortexDemo />
        </section>

        <SparklesPreview />

      </main>
    </div>
  );
}
