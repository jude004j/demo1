import { useState, useEffect } from 'react';
import { Database } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { formatINRPrice } from '../../utils/formatters';
import { MonthlyTrendsChart, HorizontalDistributionChart } from '../../components/admin/Charts';

export default function AdminAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiFetch('/api/admin/analytics', { auth: true })
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load analytics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-6 w-48 bg-[#E5E7EB] rounded-[3px]" />
        <div className="h-20 bg-white border border-[#DFE3E8] rounded-[4px]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-red-200 rounded-[4px] p-5 text-[#B91C1C] text-[13px]">
        {error}
      </div>
    );
  }

  const {
    overview,
    dataProvenance,
    popularProperties = [],
    monthlyEnquiryTrends = [],
    enquiriesByStatus = [],
    propertiesByCategory = [],
  } = data;

  const conversionRate =
    overview.totalViews > 0
      ? `${((overview.totalEnquiries / overview.totalViews) * 100).toFixed(1)}%`
      : '0%';

  const maxViews = Math.max(...popularProperties.map((p) => p.viewsCount), 1);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-[18px] font-semibold text-[#14171A]">
            Performance Analytics
          </h1>
          <p className="text-[12.5px] text-[#5E6670]">
            Aggregated directly from MongoDB views, enquiries, and property inventory
          </p>
        </div>

        <div className="inline-flex items-center gap-2 text-[11.5px] text-[#5E6670] bg-white border border-[#DFE3E8] rounded-[4px] px-3 py-1.5 self-start sm:self-auto">
          <Database className="w-3.5 h-3.5 text-[#2D537E]" />
          <span className="tabular-nums">
            {dataProvenance.seededProperties} seeded · {dataProvenance.adminCreatedProperties} added ·{' '}
            {dataProvenance.liveEnquiries} enquiries
          </span>
        </div>
      </div>

      {/* Unified Analytics Strip */}
      <div className="bg-white border border-[#DFE3E8] rounded-[4px] shadow-[0_1px_2px_rgba(16,24,40,0.03)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-[#DFE3E8]">
        <div className="px-4 py-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E6670]">
            Property Views
          </p>
          <p className="text-[22px] font-semibold text-[#14171A] tabular-nums mt-1">
            {overview.totalViews}
          </p>
          <p className="text-[11.5px] text-[#7A828C]">Recorded detail page visits</p>
        </div>
        <div className="px-4 py-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E6670]">
            Total Enquiries
          </p>
          <p className="text-[22px] font-semibold text-[#14171A] tabular-nums mt-1">
            {overview.totalEnquiries}
          </p>
          <p className="text-[11.5px] text-[#7A828C]">
            {overview.newEnquiriesCount} awaiting response
          </p>
        </div>
        <div className="px-4 py-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E6670]">
            Enquiry / View Ratio
          </p>
          <p className="text-[22px] font-semibold text-[#14171A] tabular-nums mt-1">
            {conversionRate}
          </p>
          <p className="text-[11.5px] text-[#7A828C]">Lead conversion rate</p>
        </div>
        <div className="px-4 py-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E6670]">
            Active Advisors
          </p>
          <p className="text-[22px] font-semibold text-[#14171A] tabular-nums mt-1">
            {overview.totalAgents}
          </p>
          <p className="text-[11.5px] text-[#7A828C]">
            Across {overview.activeListings} active listings
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6">
          <MonthlyTrendsChart data={monthlyEnquiryTrends} />
        </div>
        <div className="lg:col-span-3">
          <HorizontalDistributionChart
            title="Enquiry Pipeline"
            subtitle="Distribution by CRM stage"
            items={enquiriesByStatus.map((s) => ({
              label: s.status,
              count: s.count,
              colorClass:
                s.status === 'New'
                  ? 'bg-[#2D537E]'
                  : s.status === 'Site Visit Scheduled'
                  ? 'bg-[#14171A]'
                  : 'bg-[#7A828C]',
            }))}
            emptyText="No enquiries submitted yet."
          />
        </div>
        <div className="lg:col-span-3">
          <HorizontalDistributionChart
            title="Portfolio Mix"
            subtitle="Listings by property type"
            items={propertiesByCategory.map((c) => ({
              label: c.category,
              count: c.count,
              colorClass: 'bg-[#2D537E]',
            }))}
          />
        </div>
      </div>

      {/* Popular Properties Table */}
      <div className="bg-white border border-[#DFE3E8] rounded-[4px] shadow-[0_1px_2px_rgba(16,24,40,0.03)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#DFE3E8]">
          <h2 className="text-[13.5px] font-semibold text-[#14171A]">
            Top Performing Properties
          </h2>
          <p className="text-[12px] text-[#7A828C]">
            Ranked by tracked property views and associated lead enquiries
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DFE3E8] bg-[#FAFAFB] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E6670]">
                <th className="py-2.5 px-4">Property</th>
                <th className="py-2.5 px-3">Origin</th>
                <th className="py-2.5 px-3 text-right">Price</th>
                <th className="py-2.5 px-3">Views</th>
                <th className="py-2.5 px-3 text-right">Enquiries</th>
                <th className="py-2.5 px-4">Advisor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFF3] text-[12.5px]">
              {popularProperties.map((prop) => {
                const barWidth =
                  overview.totalViews === 0 ? 0 : Math.round((prop.viewsCount / maxViews) * 100);
                return (
                  <tr key={prop._id} className="hover:bg-[#FAFAFB]">
                    <td className="py-2.5 px-4">
                      <p className="font-medium text-[#14171A]">{prop.title}</p>
                      <p className="text-[11.5px] text-[#7A828C]">
                        {prop.location} · {prop.listingType} · {prop.status}
                      </p>
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-block text-[11px] font-medium px-2 py-0.5 border rounded-[3px] ${
                          prop.isSeedData
                            ? 'bg-[#F4F5F7] border-[#DFE3E8] text-[#5E6670]'
                            : 'bg-[#2D537E]/10 border-[#2D537E]/25 text-[#2D537E]'
                        }`}
                      >
                        {prop.isSeedData ? 'Sample Seed' : 'Admin Created'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-semibold text-[#14171A] tabular-nums whitespace-nowrap">
                      {formatINRPrice(prop.price, prop.listingType)}
                    </td>
                    <td className="py-2.5 px-3 min-w-[140px]">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#14171A] tabular-nums w-6">
                          {prop.viewsCount}
                        </span>
                        <div className="flex-1 h-1.5 bg-[#ECEFF3] rounded-[2px] max-w-[90px]">
                          <div
                            className="h-full bg-[#2D537E]"
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-medium text-[#14171A] tabular-nums">
                      {prop.enquiryCount}
                    </td>
                    <td className="py-2.5 px-4 text-[#5E6670]">{prop.agentName}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
