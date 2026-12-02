import { ShieldCheck, Compass, Handshake, FileCheck2 } from 'lucide-react';

const PILLARS = [
  {
    icon: Compass,
    title: 'Neighborhood Intelligence',
    description:
      'Hyper-local insights across Chennai’s micro-markets—from Boat Club Road heritage plots to coastal ECR estates.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Title & RERA',
    description:
      'Every residence undergoes thorough documentation review, encumbrance verification, and RERA compliance checks.',
  },
  {
    icon: Handshake,
    title: 'Private Advisory',
    description:
      'Dedicated senior advisors manage private viewings, valuation benchmarks, and discreet negotiations end to end.',
  },
  {
    icon: FileCheck2,
    title: 'Seamless Closings',
    description:
      'Coordinated legal, inspection, and handover support so buying or leasing remains transparent and unhurried.',
  },
];

export default function WhyEstateX({ eyebrow = 'Why EstateX', heading = 'A measured approach to finding your next residence.' }) {
  return (
    <section className="py-20 lg:py-24 bg-[#F7F8F9] border-y border-[#E5E7EB]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl mb-14">
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#2D537E] mb-3">
            {eyebrow}
          </p>
          <h2 className="text-[32px] sm:text-[38px] leading-[1.15] text-[#14171A]">
            {heading}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="space-y-4">
                <div className="w-11 h-11 bg-white border border-[#E5E7EB] flex items-center justify-center text-[#2D537E]">
                  <Icon className="w-5 h-5" strokeWidth={1.6} />
                </div>
                <h3 className="text-[17px] font-semibold text-[#14171A]">
                  {item.title}
                </h3>
                <p className="text-[14.5px] leading-relaxed text-[#525860]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
