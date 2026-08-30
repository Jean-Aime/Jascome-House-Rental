import { Navbar } from '@/components/site/navbar';
import { Footer } from '@/components/site/footer';
import { HeroSection } from '@/components/sections/hero-section';
import { PropertyCategories } from '@/components/sections/property-categories';
import { FeaturedProperties } from '@/components/sections/featured-properties';
import { PopularLocations } from '@/components/sections/popular-locations';
import { MarketStats } from '@/components/sections/market-stats';
import { VerifiedAgents } from '@/components/sections/verified-agents';
import { FeaturedDevelopers } from '@/components/sections/featured-developers';
import { Testimonials } from '@/components/sections/testimonials';
import { CTASection } from '@/components/sections/cta-section';
import { properties as fallbackProperties, agents as fallbackAgents, developers as fallbackDevelopers, testimonials as fallbackTestimonials } from '@/data';

export default function Home() {
  // Featured Properties = for-sale only
  const featured = fallbackProperties.filter((p) => p.status === 'for-sale').slice(0, 6);

  // Latest Listings = for-rent only
  const latest = [...fallbackProperties]
    .filter((p) => p.status === 'for-rent')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);

  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <PropertyCategories />
        <FeaturedProperties
          properties={featured}
          title="Featured Properties"
          subtitle="Hand-picked premium listings from our verified agents across Rwanda"
          viewAllHref="/buy?filter=featured"
        />
        <PopularLocations />
        <MarketStats />
        <VerifiedAgents agents={fallbackAgents} />
        <FeaturedDevelopers developers={fallbackDevelopers} />
        <FeaturedProperties
          properties={latest}
          title="Latest Rentals"
          subtitle="Fresh rental listings added by verified landlords and agents"
          viewAllHref="/rent?sort=newest"
        />
        <Testimonials testimonials={fallbackTestimonials} />
        <CTASection />
      </main>
      <Footer />
    </>
  );
}
