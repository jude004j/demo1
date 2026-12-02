import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import WhyEstateX from '../components/WhyEstateX';
import CTASection from '../components/CTASection';

const ABOUT_HERO_IMAGE =
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=80';

export default function AboutPage() {
  return (
    <div className="bg-white">
      {/* Intro Section */}
      <section className="py-16 lg:py-24 border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#2D537E]">
              About EstateX
            </p>
            <h1 className="text-[38px] sm:text-[48px] leading-[1.1] text-[#14171A]">
              Clarity, discretion, and architectural sensibility in Chennai real estate.
            </h1>
            <p className="text-[16px] leading-[1.75] text-[#4A5058]">
              Founded in Chennai, EstateX is an advisory-led residential brokerage built
              around a simple conviction: acquiring or leasing a home deserves thoughtful
              curation, verified data, and unhurried counsel rather than high-pressure sales.
            </p>
            <p className="text-[16px] leading-[1.75] text-[#4A5058]">
              Whether you are evaluating a heritage bungalow off Boat Club Road, a coastal
              villa along East Coast Road, or a modern terrace apartment in Adyar, our
              advisors pair deep neighborhood familiarity with rigorous legal and valuation
              diligence.
            </p>
            <div className="pt-2">
              <Link
                to="/properties"
                className="inline-flex items-center gap-2 text-[14px] font-medium text-[#2D537E] hover:text-[#213E60]"
              >
                Explore our curated portfolio
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] bg-[#F3F4F6] overflow-hidden border border-[#E5E7EB]">
              <img
                src={ABOUT_HERO_IMAGE}
                alt="Curated living space interior representing EstateX advisory"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            <div className="border border-[#E5E7EB] p-8 sm:p-10">
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#2D537E] mb-3">
                Our Mission
              </p>
              <h2 className="text-[28px] sm:text-[32px] leading-[1.2] text-[#14171A] mb-4">
                Elevate every residential decision through transparency.
              </h2>
              <p className="text-[15.5px] leading-[1.75] text-[#525860]">
                We replace fragmented listings and guesswork with thoroughly vetted homes,
                clear documentation, and candid pricing benchmarks—empowering families,
                returning NRIs, and corporate executives to move forward with certainty.
              </p>
            </div>

            <div className="border border-[#E5E7EB] p-8 sm:p-10">
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#2D537E] mb-3">
                Our Vision
              </p>
              <h2 className="text-[28px] sm:text-[32px] leading-[1.2] text-[#14171A] mb-4">
                Set the benchmark for modern brokerage in South India.
              </h2>
              <p className="text-[15.5px] leading-[1.75] text-[#525860]">
                To be Chennai’s most trusted residential partner—known for celebrating good
                architecture, preserving neighborhood character, and building relationships
                that endure long after key handover.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose EstateX */}
      <WhyEstateX
        eyebrow="Our Standard"
        heading="Why discerning buyers and homeowners choose EstateX."
      />

      <CTASection />
    </div>
  );
}
