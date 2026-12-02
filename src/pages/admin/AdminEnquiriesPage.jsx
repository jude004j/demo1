import { useState, useEffect, useCallback, useMemo } from 'react';
import { Search, Eye, X, Trash2, Calendar, Phone, Mail, RotateCcw } from 'lucide-react';
import { apiFetch } from '../../services/api';
import Pagination from '../../components/admin/Pagination';

const ENQUIRY_STATUSES = ['New', 'Contacted', 'Site Visit Scheduled', 'Closed'];

const STATUS_BADGE = {
  New: 'bg-[#2D537E]/10 text-[#2D537E] border-[#2D537E]/25',
  Contacted: 'bg-amber-50 text-amber-800 border-amber-200',
  'Site Visit Scheduled': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Closed: 'bg-[#F4F5F7] text-[#5E6670] border-[#DFE3E8]',
};

const SOURCE_LABELS = {
  property_visit: 'Property Visit',
  contact_form: 'Contact Form',
  sell_enquiry: 'Sell Enquiry',
};

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [agentFilter, setAgentFilter] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const query = new URLSearchParams();
      if (search.trim()) query.set('search', search.trim());
      if (statusFilter) query.set('status', statusFilter);
      if (sourceFilter) query.set('source', sourceFilter);
      if (agentFilter) query.set('assignedAgent', agentFilter);

      const [enqRes, agentRes] = await Promise.all([
        apiFetch(`/api/admin/enquiries?${query.toString()}`, { auth: true }),
        apiFetch('/api/admin/agents', { auth: true }),
      ]);
      setEnquiries(enqRes.enquiries || []);
      setAgents(agentRes.agents || []);
    } catch (err) {
      setError(err.message || 'Unable to load customer enquiries.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sourceFilter, agentFilter]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, sourceFilter, agentFilter, pageSize]);

  const paginatedEnquiries = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return enquiries.slice(start, start + pageSize);
  }, [enquiries, currentPage, pageSize]);

  const patchEnquiry = async (id, payload) => {
    try {
      const res = await apiFetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        auth: true,
        body: payload,
      });
      setEnquiries((prev) => prev.map((e) => (e._id === id ? res.enquiry : e)));
      if (selectedEnquiry?._id === id) {
        setSelectedEnquiry(res.enquiry);
      }
      return res.enquiry;
    } catch (err) {
      alert(err.message || 'Failed to update enquiry.');
      return null;
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedEnquiry) return;
    setSavingNotes(true);
    await patchEnquiry(selectedEnquiry._id, { adminNotes: notesDraft });
    setSavingNotes(false);
  };

  const handleDelete = async (enq) => {
    if (!window.confirm(`Delete enquiry from ${enq.customerName}?`)) return;
    try {
      await apiFetch(`/api/admin/enquiries/${enq._id}`, {
        method: 'DELETE',
        auth: true,
      });
      setEnquiries((prev) => prev.filter((e) => e._id !== enq._id));
      if (selectedEnquiry?._id === enq._id) setSelectedEnquiry(null);
    } catch (err) {
      alert(err.message || 'Failed to delete enquiry.');
    }
  };

  const hasFilters = Boolean(search || statusFilter || sourceFilter || agentFilter);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-[18px] font-semibold text-[#14171A]">Enquiries &amp; Leads</h1>
          <p className="text-[12.5px] text-[#5E6670]">
            Assign advisors, schedule follow-ups, and track client pipeline stages
          </p>
        </div>
        <span className="text-[12px] text-[#5E6670] tabular-nums bg-white border border-[#DFE3E8] px-3 py-1.5 rounded-[4px] self-start sm:self-auto">
          Total Leads: <strong className="text-[#14171A]">{enquiries.length}</strong>
        </span>
      </div>

      {error && (
        <div className="bg-white border border-red-200 rounded-[4px] px-4 py-3 text-[13px] text-[#B91C1C]">
          {error}
        </div>
      )}

      {/* Unified CRM Table Card */}
      <div className="bg-white border border-[#DFE3E8] rounded-[4px] shadow-[0_1px_2px_rgba(16,24,40,0.03)] overflow-hidden">
        {/* Toolbar */}
        <div className="p-3 border-b border-[#DFE3E8] bg-[#FAFAFB] flex flex-col lg:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-[#7A828C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer name, phone, email, or property..."
              className="w-full pl-8 pr-3 py-1.5 text-[13px] bg-white border border-[#D1D5DB] rounded-[4px] focus:border-[#2D537E] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 text-[12.5px] border border-[#D1D5DB] rounded-[4px] bg-white focus:border-[#2D537E] focus:outline-none"
            >
              <option value="">All Statuses</option>
              {ENQUIRY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="px-2.5 py-1.5 text-[12.5px] border border-[#D1D5DB] rounded-[4px] bg-white focus:border-[#2D537E] focus:outline-none"
            >
              <option value="">All Sources</option>
              <option value="property_visit">Property Visit</option>
              <option value="contact_form">Contact Form</option>
              <option value="sell_enquiry">Sell Enquiry</option>
            </select>

            <select
              value={agentFilter}
              onChange={(e) => setAgentFilter(e.target.value)}
              className="px-2.5 py-1.5 text-[12.5px] border border-[#D1D5DB] rounded-[4px] bg-white focus:border-[#2D537E] focus:outline-none"
            >
              <option value="">All Advisors</option>
              <option value="unassigned">Unassigned</option>
              {agents.map((ag) => (
                <option key={ag._id} value={ag._id}>
                  {ag.name}
                </option>
              ))}
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('');
                  setSourceFilter('');
                  setAgentFilter('');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[12px] font-medium text-[#2D537E] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* CRM Table */}
        {loading ? (
          <div className="p-10 text-center text-[13px] text-[#7A828C]">
            Loading customer enquiries...
          </div>
        ) : enquiries.length === 0 ? (
          <div className="p-10 text-center space-y-1.5">
            <p className="text-[14px] font-medium text-[#14171A]">No enquiries recorded</p>
            <p className="text-[12.5px] text-[#7A828C]">
              Client visit requests and contact messages submitted on the public website will appear
              here.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#DFE3E8] bg-[#FAFAFB] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E6670]">
                    <th className="py-2.5 px-4">Customer</th>
                    <th className="py-2.5 px-3">Interested Property</th>
                    <th className="py-2.5 px-3">Source</th>
                    <th className="py-2.5 px-3">Enquiry Date</th>
                    <th className="py-2.5 px-3">Assigned Advisor</th>
                    <th className="py-2.5 px-3">Follow-Up</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEFF3] text-[12.5px]">
                  {paginatedEnquiries.map((enq) => (
                    <tr key={enq._id} className="hover:bg-[#FAFAFB]">
                      <td className="py-2.5 px-4">
                        <p className="font-medium text-[#14171A]">{enq.customerName}</p>
                        <p className="text-[11.5px] text-[#5E6670] tabular-nums">
                          {enq.customerPhone}
                        </p>
                      </td>
                      <td className="py-2.5 px-3">
                        <p className="font-medium text-[#14171A] truncate max-w-[200px]">
                          {enq.property?.title ||
                            enq.propertyTitle ||
                            enq.preferredLocation ||
                            'General Consultation'}
                        </p>
                        {enq.preferredDate && (
                          <p className="text-[11px] text-[#7A828C] tabular-nums">
                            Visit: {enq.preferredDate}
                          </p>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-[#5E6670] whitespace-nowrap">
                        {SOURCE_LABELS[enq.source] || enq.source}
                      </td>
                      <td className="py-2.5 px-3 text-[#5E6670] tabular-nums whitespace-nowrap">
                        {new Date(enq.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-2.5 px-3">
                        <select
                          value={enq.assignedAgent?._id || enq.assignedAgent || ''}
                          onChange={(e) =>
                            patchEnquiry(enq._id, { assignedAgent: e.target.value || null })
                          }
                          aria-label={`Assign advisor to ${enq.customerName}`}
                          className="px-2 py-1 text-[12px] border border-[#D1D5DB] rounded-[3px] bg-white text-[#14171A] focus:border-[#2D537E] focus:outline-none cursor-pointer max-w-[150px]"
                        >
                          <option value="">Unassigned</option>
                          {agents.map((ag) => (
                            <option key={ag._id} value={ag._id}>
                              {ag.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="date"
                          value={enq.followUpDate || ''}
                          onChange={(e) =>
                            patchEnquiry(enq._id, { followUpDate: e.target.value })
                          }
                          aria-label={`Follow-up date for ${enq.customerName}`}
                          className="px-2 py-1 text-[11.5px] border border-[#D1D5DB] rounded-[3px] bg-white text-[#14171A] tabular-nums focus:border-[#2D537E] focus:outline-none"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <select
                          value={enq.status}
                          onChange={(e) => patchEnquiry(enq._id, { status: e.target.value })}
                          aria-label={`Status for ${enq.customerName}`}
                          className={`text-[11.5px] font-medium px-2 py-1 border rounded-[3px] cursor-pointer focus:outline-none ${
                            STATUS_BADGE[enq.status] || 'bg-[#F4F5F7] text-[#5E6670]'
                          }`}
                        >
                          {ENQUIRY_STATUSES.map((s) => (
                            <option key={s} value={s} className="bg-white text-[#14171A]">
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedEnquiry(enq);
                              setNotesDraft(enq.adminNotes || '');
                            }}
                            title="Open CRM record & notes"
                            className="p-1.5 text-[#5E6670] hover:text-[#2D537E] hover:bg-[#F4F5F7] rounded-[3px] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(enq)}
                            title="Delete enquiry"
                            className="p-1.5 text-[#5E6670] hover:text-[#B91C1C] hover:bg-red-50 rounded-[3px] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={currentPage}
              totalItems={enquiries.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
            />
          </>
        )}
      </div>

      {/* Enquiry CRM Record Modal */}
      {selectedEnquiry && (
        <div className="fixed inset-0 z-50 bg-[#14171A]/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#DFE3E8] rounded-[4px] shadow-[0_12px_32px_rgba(16,24,40,0.16)] w-full max-w-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#DFE3E8] bg-[#FAFAFB] flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#2D537E]">
                  {SOURCE_LABELS[selectedEnquiry.source] || 'Lead Record'}
                </p>
                <h2 className="text-[16px] font-semibold text-[#14171A]">
                  {selectedEnquiry.customerName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                className="p-1 text-[#5E6670] hover:text-[#14171A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[12.5px] text-[#3C424A] bg-[#FAFAFB] border border-[#DFE3E8] rounded-[4px] p-3">
                <p className="flex items-center gap-2 tabular-nums">
                  <Phone className="w-3.5 h-3.5 text-[#2D537E]" />
                  {selectedEnquiry.customerPhone}
                </p>
                <p className="flex items-center gap-2 truncate">
                  <Mail className="w-3.5 h-3.5 text-[#2D537E]" />
                  {selectedEnquiry.customerEmail}
                </p>
                {selectedEnquiry.preferredDate && (
                  <p className="sm:col-span-2 flex items-center gap-2 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-[#2D537E]" />
                    Requested Visit: {selectedEnquiry.preferredDate} (
                    {selectedEnquiry.preferredTimeSlot})
                  </p>
                )}
              </div>

              {(selectedEnquiry.property?.title || selectedEnquiry.propertyTitle) && (
                <div className="text-[12.5px] text-[#3C424A]">
                  <span className="text-[#7A828C]">Interested Property: </span>
                  <strong className="text-[#14171A]">
                    {selectedEnquiry.property?.title || selectedEnquiry.propertyTitle}
                  </strong>
                </div>
              )}

              {selectedEnquiry.message && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#5E6670] mb-1">
                    Customer Message
                  </p>
                  <p className="text-[13px] leading-relaxed text-[#14171A] bg-[#FAFAFB] p-3 border border-[#DFE3E8] rounded-[4px]">
                    {selectedEnquiry.message}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#3C424A] mb-1">
                    Assigned Advisor
                  </label>
                  <select
                    value={
                      selectedEnquiry.assignedAgent?._id ||
                      selectedEnquiry.assignedAgent ||
                      ''
                    }
                    onChange={(e) =>
                      patchEnquiry(selectedEnquiry._id, {
                        assignedAgent: e.target.value || null,
                      })
                    }
                    className="w-full px-3 py-1.5 text-[13px] border border-[#D1D5DB] rounded-[4px] bg-white focus:border-[#2D537E] focus:outline-none"
                  >
                    <option value="">Unassigned</option>
                    {agents.map((ag) => (
                      <option key={ag._id} value={ag._id}>
                        {ag.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#3C424A] mb-1">
                    Follow-Up Date
                  </label>
                  <input
                    type="date"
                    value={selectedEnquiry.followUpDate || ''}
                    onChange={(e) =>
                      patchEnquiry(selectedEnquiry._id, {
                        followUpDate: e.target.value,
                      })
                    }
                    className="w-full px-3 py-1.5 text-[13px] border border-[#D1D5DB] rounded-[4px] bg-white tabular-nums focus:border-[#2D537E] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#3C424A] mb-1">
                  Internal Advisor Notes
                </label>
                <textarea
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Record call summary, client budget, or next step..."
                  className="w-full px-3 py-2 text-[13px] border border-[#D1D5DB] rounded-[4px] focus:border-[#2D537E] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#ECEFF3]">
                <button
                  type="button"
                  onClick={() => setSelectedEnquiry(null)}
                  className="px-3.5 py-1.5 text-[12.5px] font-medium border border-[#D1D5DB] rounded-[4px] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  disabled={savingNotes}
                  className="px-4 py-1.5 text-[12.5px] font-medium bg-[#2D537E] hover:bg-[#213E60] text-white rounded-[4px] cursor-pointer"
                >
                  {savingNotes ? 'Saving...' : 'Save Notes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
