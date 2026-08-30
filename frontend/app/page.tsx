import { Navbar } from '@/Frontend/components/site/navbar';
import { Footer } from '@/Frontend/components/site/footer';
import { HeroSection } from '@/Frontend/components/sections/hero-section';
import { PropertyCategories } from '@/Frontend/components/sections/property-categories';
import { FeaturedProperties } from '@/Frontend/components/sections/featured-properties';
import { PopularLocations } from '@/Frontend/components/sections/popular-locations';
import { MarketStats } from '@/Frontend/components/sections/market-stats';
import { VerifiedAgents } from '@/Frontend/components/sections/verified-agents';
import { FeaturedDevelopers } from '@/Frontend/components/sections/featured-developers';
import { Testimonials } from '@/Frontend/components/sections/testimonials';
import { CTASection } from '@/Frontend/components/sections/cta-section';
import { fetchFeaturedProperties, fetchLatestProperties, fetchAgents, fetchDevelopers, fetchTestimonials } from '@/Backend/queries';
import { properties as fallbackProperties, agents as fallbackAgents, developers as fallbackDevelopers, testimonials as fallbackTestimonials } from '@/Backend/data';

export default async function Home() {
  let featured = await fetchFeaturedProperties();
  if (featured.length === 0) featured = fallbackProperties.filter((p) => p.featured);

  let latest = await fetchLatestProperties(6);
  if (latest.length === 0) latest = [...fallbackProperties].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6);

  let agents = await fetchAgents();
  if (agents.length === 0) agents = fallbackAgents;

  let developers = await fetchDevelopers();
  if (developers.length === 0) developers = fallbackDevelopers;

  let testimonials = await fetchTestimonials();
  if (testimonials.length === 0) testimonials = fallbackTestimonials;

  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <PropertyCategories />
        <FeaturedProperties properties={featured} />
        <PopularLocations />
        <MarketStats />
        <VerifiedAgents agents={agents} />
        <FeaturedDevelopers developers={developers} />
        <FeaturedProperties
          properties={latest}
          title="Latest Listings"
          subtitle="The newest properties added to our marketplace, fresh from verified sellers"
          viewAllHref="/buy?sort=newest"
        />
        <Testimonials testimonials={testimonials} />
        <CTASection />
      </main>
      <Footer />
    </>
  );
}
