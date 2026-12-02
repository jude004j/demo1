import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, ExternalLink, RotateCcw } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { formatArea, formatINRPrice } from '../../utils/formatters';
import { PROPERTY_TYPES } from '../../data/properties';
import PropertyFormModal from '../../components/admin/PropertyFormModal';
import Pagination from '../../components/admin/Pagination';

const STATUS_STYLE = {
  Active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Sold: 'bg-[#14171A] text-white border-[#14171A]',
  Rented: 'bg-[#2D537E]/10 text-[#2D537E] border-[#2D537E]/25',
  Draft: 'bg-[#F4F5F7] text-[#5E6670] border-[#DFE3E8]',
};

export default function AdminPropertiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [listingFilter, setListingFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditingProperty(null);
      setModalOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const query = new URLSearchParams();
      if (search.trim()) query.set('search', search.trim());
      if (statusFilter) query.set('status', statusFilter);
      if (listingFilter) query.set('listingType', listingFilter);

      const [propRes, agentRes] = await Promise.all([
        apiFetch(`/api/admin/properties?${query.toString()}`, { auth: true }),
        apiFetch('/api/admin/agents', { auth: true }),
      ]);
      setProperties(propRes.properties || []);
      setAgents(agentRes.agents || []);
    } catch (err) {
      setError(err.message || 'Unable to load properties.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, listingFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredProperties = useMemo(() => {
    if (!typeFilter) return properties;
    return properties.filter((p) => p.propertyType === typeFilter);
  }, [properties, typeFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, listingFilter, typeFilter, pageSize]);

  const paginatedProperties = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProperties.slice(start, start + pageSize);
  }, [filteredProperties, currentPage, pageSize]);

  const handleStatusChange = async (propertyId, newStatus) => {
    try {
      const res = await apiFetch(`/api/admin/properties/${propertyId}/status`, {
        method: 'PATCH',
        auth: true,
        body: { status: newStatus },
      });
      setProperties((prev) =>
        prev.map((p) => (p._id === propertyId ? res.property : p))
      );
    } catch (err) {
      alert(err.message || 'Failed to update status.');
    }
  };

  const handleDelete = async (property) => {
    if (!window.confirm(`Delete "${property.title}" permanently?`)) return;
    try {
      await apiFetch(`/api/admin/properties/${property._id}`, {
        method: 'DELETE',
        auth: true,
      });
      setProperties((prev) => prev.filter((p) => p._id !== property._id));
    } catch (err) {
      alert(err.message || 'Unable to delete property.');
    }
  };

  const hasFilters = Boolean(search || statusFilter || listingFilter || typeFilter);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold text-[#14171A]">Property Inventory</h1>
          <p className="text-[12.5px] text-[#5E6670]">
            Manage Chennai sale and lease listings, pricing, media, and publication status
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingProperty(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 bg-[#2D537E] hover:bg-[#213E60] text-white text-[12.5px] font-medium px-3.5 py-2 rounded-[4px] transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Property
        </button>
      </div>

      {error && (
        <div className="bg-white border border-red-200 rounded-[4px] px-4 py-3 text-[13px] text-[#B91C1C]">
          {error}
        </div>
      )}

      {/* Unified Filter + Table + Pagination Container */}
      <div className="bg-white border border-[#DFE3E8] rounded-[4px] shadow-[0_1px_2px_rgba(16,24,40,0.03)] overflow-hidden">
        {/* Toolbar */}
        <div className="p-3 border-b border-[#DFE3E8] bg-[#FAFAFB] flex flex-col lg:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-[#7A828C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, enclave, or neighborhood..."
              className="w-full pl-8 pr-3 py-1.5 text-[13px] bg-white border border-[#D1D5DB] rounded-[4px] focus:border-[#2D537E] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={listingFilter}
              onChange={(e) => setListingFilter(e.target.value)}
              className="px-2.5 py-1.5 text-[12.5px] border border-[#D1D5DB] rounded-[4px] bg-white focus:border-[#2D537E] focus:outline-none"
            >
              <option value="">All Categories</option>
              <option value="Buy">Buy</option>
              <option value="Rent">Rent</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-2.5 py-1.5 text-[12.5px] border border-[#D1D5DB] rounded-[4px] bg-white focus:border-[#2D537E] focus:outline-none"
            >
              <option value="">All Types</option>
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 text-[12.5px] border border-[#D1D5DB] rounded-[4px] bg-white focus:border-[#2D537E] focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Sold">Sold</option>
              <option value="Rented">Rented</option>
              <option value="Draft">Draft</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setListingFilter('');
                  setTypeFilter('');
                  setStatusFilter('');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[12px] font-medium text-[#2D537E] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="p-10 text-center text-[13px] text-[#7A828C]">
            Loading property inventory...
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="p-10 text-center space-y-1.5">
            <p className="text-[14px] font-medium text-[#14171A]">
              No matching properties found
            </p>
            <p className="text-[12.5px] text-[#7A828C]">
              Adjust your search filters or add a new property listing.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#DFE3E8] bg-[#FAFAFB] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E6670]">
                    <th className="py-2.5 px-4">Property</th>
                    <th className="py-2.5 px-3">Location</th>
                    <th className="py-2.5 px-3">Category / Type</th>
                    <th className="py-2.5 px-3 text-right">Price</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Advisor</th>
                    <th className="py-2.5 px-3 text-right">Views</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEFF3] text-[12.5px]">
                  {paginatedProperties.map((prop) => (
                    <tr key={prop._id} className="hover:bg-[#FAFAFB]">
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={prop.images?.[0]}
                            alt={prop.title}
                            className="w-12 h-9 object-cover rounded-[3px] border border-[#DFE3E8] shrink-0 bg-[#F4F5F7]"
                          />
                          <div className="min-w-0">
                            <p className="font-medium text-[#14171A] truncate max-w-[230px]">
                              {prop.title}
                            </p>
                            <p className="text-[11.5px] text-[#7A828C] tabular-nums">
                              {prop.bedrooms} Bed · {prop.bathrooms} Bath ·{' '}
                              {formatArea(prop.areaSqFt)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-[#3C424A]">
                        <p className="font-medium">{prop.location}</p>
                        {prop.neighborhood && (
                          <p className="text-[11px] text-[#7A828C]">{prop.neighborhood}</p>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-medium text-[#14171A]">{prop.listingType}</span>
                        <span className="text-[#7A828C]"> · {prop.propertyType}</span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-[#14171A] tabular-nums whitespace-nowrap">
                        {formatINRPrice(prop.price, prop.listingType)}
                      </td>
                      <td className="py-2.5 px-3">
                        <select
                          value={prop.status}
                          onChange={(e) => handleStatusChange(prop._id, e.target.value)}
                          aria-label={`Status for ${prop.title}`}
                          className={`text-[11.5px] font-medium px-2 py-0.5 border rounded-[3px] cursor-pointer focus:outline-none ${
                            STATUS_STYLE[prop.status] || 'bg-[#F4F5F7] text-[#5E6670]'
                          }`}
                        >
                          <option value="Active" className="bg-white text-[#14171A]">
                            Active
                          </option>
                          <option value="Sold" className="bg-white text-[#14171A]">
                            Sold
                          </option>
                          <option value="Rented" className="bg-white text-[#14171A]">
                            Rented
                          </option>
                          <option value="Draft" className="bg-white text-[#14171A]">
                            Draft
                          </option>
                        </select>
                      </td>
                      <td className="py-2.5 px-3 text-[#5E6670] whitespace-nowrap">
                        {prop.agent?.name || <span className="text-[#9CA3AF]">Unassigned</span>}
                      </td>
                      <td className="py-2.5 px-3 text-right font-medium text-[#14171A] tabular-nums">
                        {prop.viewsCount || 0}
                      </td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {prop.status === 'Active' && (
                            <Link
                              to={`/properties/${prop.slug}`}
                              target="_blank"
                              title="Open public listing"
                              className="p-1.5 text-[#5E6670] hover:text-[#2D537E] hover:bg-[#F4F5F7] rounded-[3px]"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProperty(prop);
                              setModalOpen(true);
                            }}
                            title="Edit listing"
                            className="p-1.5 text-[#5E6670] hover:text-[#14171A] hover:bg-[#F4F5F7] rounded-[3px] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(prop)}
                            title="Delete listing"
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
              totalItems={filteredProperties.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
            />
          </>
        )}
      </div>

      <PropertyFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialProperty={editingProperty}
        agents={agents}
        onSaved={loadData}
      />
    </div>
  );
}
