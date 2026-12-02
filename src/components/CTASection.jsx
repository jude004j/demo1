import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function CTASection() {
  return (
    <section className="py-20 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="border border-[#E5E7EB] bg-[#F7F8F9] px-6 py-12 sm:px-12 sm:py-16 lg:px-16 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#2D537E] mb-3">
              Private Representation
            </p>
            <h2 className="text-[30px] sm:text-[38px] leading-[1.15] text-[#14171A] mb-4">
              Considering selling or leasing your Chennai property?
            </h2>
            <p className="text-[15.5px] leading-relaxed text-[#525860]">
              Partner with EstateX for editorial presentation, discreet buyer outreach,
              and evidence-backed valuation across Chennai’s premier residential enclaves.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 shrink-0">
            <Link
              to="/contact?intent=sell"
              className="inline-flex items-center justify-center gap-2 bg-[#2D537E] hover:bg-[#213E60] text-white text-[14px] font-medium px-6 py-3.5 transition-colors"
            >
              List With EstateX
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/properties"
              className="inline-flex items-center justify-center bg-white border border-[#D1D5DB] hover:border-[#14171A] text-[#14171A] text-[14px] font-medium px-6 py-3.5 transition-colors"
            >
              Browse Properties
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
