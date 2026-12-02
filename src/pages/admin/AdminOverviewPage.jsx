import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Database, Clock } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { formatINRPrice } from '../../utils/formatters';
import { MonthlyTrendsChart } from '../../components/admin/Charts';

const ENQUIRY_STATUS_STYLE = {
  New: 'bg-[#2D537E]/10 text-[#2D537E] border-[#2D537E]/25',
  Contacted: 'bg-amber-50 text-amber-800 border-amber-200',
  'Site Visit Scheduled': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Closed: 'bg-[#F4F5F7] text-[#5E6670] border-[#DFE3E8]',
};

const PROP_STATUS_STYLE = {
  Active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Sold: 'bg-[#14171A] text-white border-[#14171A]',
  Rented: 'bg-[#2D537E]/10 text-[#2D537E] border-[#2D537E]/25',
  Draft: 'bg-[#F4F5F7] text-[#5E6670] border-[#DFE3E8]',
};

const TIMELINE_DOT = {
  enquiry: 'bg-[#2D537E]',
  property: 'bg-[#14171A]',
  agent: 'bg-[#7A828C]',
};

function formatShortDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AdminOverviewPage() {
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
        if (active) setError(err.message || 'Failed to load dashboard overview.');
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 h-64 bg-white border border-[#DFE3E8] rounded-[4px]" />
          <div className="lg:col-span-4 h-64 bg-white border border-[#DFE3E8] rounded-[4px]" />
        </div>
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
    recentEnquiries = [],
    recentlyAddedProperties = [],
    activityTimeline = [],
    monthlyEnquiryTrends = [],
  } = data;

  const kpiItems = [
    {
      label: 'Total Properties',
      value: overview.totalProperties,
      meta: `${overview.buyCount} Buy · ${overview.rentCount} Rent`,
    },
    {
      label: 'Active Listings',
      value: overview.activeListings,
      meta: 'Live on website',
    },
    {
      label: 'Sold Properties',
      value: overview.soldProperties,
      meta: 'Closed sales',
    },
    {
      label: 'Rental Listings',
      value: overview.rentCount,
      meta: `${overview.rentedProperties} leased`,
    },
    {
      label: 'Total Enquiries',
      value: overview.totalEnquiries,
      meta: `${overview.newEnquiriesCount} unread / new`,
    },
    {
      label: 'Property Views',
      value: overview.totalViews,
      meta: 'Tracked sessions',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Compact Page Title + DB Provenance */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-[18px] font-semibold text-[#14171A]">
            Executive Overview
          </h1>
          <p className="text-[12.5px] text-[#5E6670]">
            Real-time portfolio inventory, lead intake, and operational activity
          </p>
        </div>

        <div className="inline-flex items-center gap-2 text-[11.5px] text-[#5E6670] bg-white border border-[#DFE3E8] rounded-[4px] px-3 py-1.5 self-start sm:self-auto">
          <Database className="w-3.5 h-3.5 text-[#2D537E]" />
          <span className="tabular-nums">
            DB: <strong className="text-[#14171A]">{dataProvenance.seededProperties}</strong> seeded ·{' '}
            <strong className="text-[#14171A]">{dataProvenance.adminCreatedProperties}</strong> added ·{' '}
            <strong className="text-[#14171A]">{dataProvenance.liveEnquiries}</strong> enquiries
          </span>
        </div>
      </div>

      {/* Unified Business KPI Strip */}
      <div className="bg-white border border-[#DFE3E8] rounded-[4px] shadow-[0_1px_2px_rgba(16,24,40,0.03)] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-[#DFE3E8]">
        {kpiItems.map((kpi) => (
          <div key={kpi.label} className="px-4 py-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E6670]">
              {kpi.label}
            </p>
            <p className="text-[22px] font-semibold text-[#14171A] tabular-nums mt-1 leading-tight">
              {kpi.value}
            </p>
            <p className="text-[11.5px] text-[#7A828C] mt-0.5 tabular-nums">{kpi.meta}</p>
          </div>
        ))}
      </div>

      {/* Chart + Compact Activity Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <MonthlyTrendsChart data={monthlyEnquiryTrends} />
        </div>

        <div className="lg:col-span-5 bg-white border border-[#DFE3E8] rounded-[4px] shadow-[0_1px_2px_rgba(16,24,40,0.03)] flex flex-col">
          <div className="px-4 py-3 border-b border-[#DFE3E8] flex items-center justify-between">
            <div>
              <h2 className="text-[13.5px] font-semibold text-[#14171A]">
                Activity Timeline
              </h2>
              <p className="text-[12px] text-[#7A828C]">
                Recent database events across listings &amp; leads
              </p>
            </div>
            <Clock className="w-4 h-4 text-[#7A828C]" />
          </div>

          <div className="p-4 flex-1">
            {activityTimeline.length === 0 ? (
              <p className="text-[12.5px] text-[#7A828C] py-6 text-center">
                No recorded activity yet.
              </p>
            ) : (
              <ol className="relative border-l border-[#DFE3E8] ml-2 space-y-3.5">
                {activityTimeline.map((event) => (
                  <li key={event.id} className="pl-4 relative">
                    <span
                      className={`w-2 h-2 rounded-full absolute -left-[4.5px] top-1.5 ${
                        TIMELINE_DOT[event.type] || 'bg-[#7A828C]'
                      }`}
                    />
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[12.5px] font-medium text-[#14171A] truncate">
                        {event.title}
                      </p>
                      <span className="text-[11px] text-[#7A828C] shrink-0 tabular-nums">
                        {formatShortDateTime(event.timestamp)}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#5E6670] truncate">{event.detail}</p>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>

      {/* Recent Enquiries + Recently Added Properties */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Recent Enquiries Table */}
        <div className="xl:col-span-7 bg-white border border-[#DFE3E8] rounded-[4px] shadow-[0_1px_2px_rgba(16,24,40,0.03)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#DFE3E8] flex items-center justify-between">
            <div>
              <h2 className="text-[13.5px] font-semibold text-[#14171A]">
                Recent Enquiries
              </h2>
              <p className="text-[12px] text-[#7A828C]">
                Latest incoming client enquiries
              </p>
            </div>
            <Link
              to="/admin/enquiries"
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#2D537E] hover:underline"
            >
              All enquiries
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentEnquiries.length === 0 ? (
            <div className="p-8 text-center text-[12.5px] text-[#7A828C]">
              No customer enquiries recorded yet. Submissions from the public website appear here
              immediately.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#DFE3E8] bg-[#FAFAFB] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E6670]">
                    <th className="py-2.5 px-4">Customer</th>
                    <th className="py-2.5 px-3">Property / Interest</th>
                    <th className="py-2.5 px-3">Advisor</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEFF3] text-[12.5px]">
                  {recentEnquiries.map((enq) => (
                    <tr key={enq._id} className="hover:bg-[#FAFAFB]">
                      <td className="py-2.5 px-4">
                        <p className="font-medium text-[#14171A]">{enq.customerName}</p>
                        <p className="text-[11.5px] text-[#7A828C] tabular-nums">
                          {enq.customerPhone}
                        </p>
                      </td>
                      <td className="py-2.5 px-3 text-[#3C424A] max-w-[190px] truncate">
                        {enq.property?.title ||
                          enq.propertyTitle ||
                          enq.preferredLocation ||
                          enq.inquiryType}
                      </td>
                      <td className="py-2.5 px-3 text-[#5E6670]">
                        {enq.assignedAgent?.name || (
                          <span className="text-[#9CA3AF]">Unassigned</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-[#5E6670] tabular-nums whitespace-nowrap">
                        {new Date(enq.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </td>
                      <td className="py-2.5 px-4">
                        <span
                          className={`inline-block text-[11px] font-medium px-2 py-0.5 border rounded-[3px] ${
                            ENQUIRY_STATUS_STYLE[enq.status] || 'bg-[#F4F5F7] text-[#5E6670]'
                          }`}
                        >
                          {enq.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recently Added Properties Table */}
        <div className="xl:col-span-5 bg-white border border-[#DFE3E8] rounded-[4px] shadow-[0_1px_2px_rgba(16,24,40,0.03)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#DFE3E8] flex items-center justify-between">
            <div>
              <h2 className="text-[13.5px] font-semibold text-[#14171A]">
                Recently Added Properties
              </h2>
              <p className="text-[12px] text-[#7A828C]">
                Latest inventory entries in MongoDB
              </p>
            </div>
            <Link
              to="/admin/properties"
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#2D537E] hover:underline"
            >
              Inventory
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentlyAddedProperties.length === 0 ? (
            <div className="p-8 text-center text-[12.5px] text-[#7A828C]">
              No properties found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#DFE3E8] bg-[#FAFAFB] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E6670]">
                    <th className="py-2.5 px-4">Property</th>
                    <th className="py-2.5 px-3 text-right">Price</th>
                    <th className="py-2.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEFF3] text-[12.5px]">
                  {recentlyAddedProperties.map((prop) => (
                    <tr key={prop._id} className="hover:bg-[#FAFAFB]">
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={prop.images?.[0]}
                            alt={prop.title}
                            className="w-11 h-8 object-cover rounded-[3px] border border-[#DFE3E8] shrink-0 bg-[#F4F5F7]"
                          />
                          <div className="min-w-0">
                            <p className="font-medium text-[#14171A] truncate max-w-[180px]">
                              {prop.title}
                            </p>
                            <p className="text-[11px] text-[#7A828C] truncate">
                              {prop.location} · {prop.listingType}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-[#14171A] tabular-nums whitespace-nowrap">
                        {formatINRPrice(prop.price, prop.listingType)}
                      </td>
                      <td className="py-2.5 px-4">
                        <span
                          className={`inline-block text-[11px] font-medium px-2 py-0.5 border rounded-[3px] ${
                            PROP_STATUS_STYLE[prop.status] || 'bg-[#F4F5F7] text-[#5E6670]'
                          }`}
                        >
                          {prop.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
