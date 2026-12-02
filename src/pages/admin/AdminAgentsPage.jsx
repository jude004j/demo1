import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Building2, X, Trash2 } from 'lucide-react';
import { apiFetch } from '../../services/api';
import { isValidEmail, isValidPhone } from '../../utils/formatters';

const EMPTY_AGENT = {
  name: '',
  role: 'Residential Advisor',
  email: '',
  phone: '',
  avatar: '',
  bio: '',
  isActive: true,
};

export default function AdminAgentsPage() {
  const [agents, setAgents] = useState([]);
  const [allProperties, setAllProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [agentModalOpen, setAgentModalOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState(null);
  const [form, setForm] = useState(EMPTY_AGENT);
  const [formErrors, setFormErrors] = useState({});
  const [savingAgent, setSavingAgent] = useState(false);

  const [assignModalAgent, setAssignModalAgent] = useState(null);
  const [selectedPropertyIds, setSelectedPropertyIds] = useState([]);
  const [savingAssign, setSavingAssign] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [agentRes, propRes] = await Promise.all([
        apiFetch('/api/admin/agents', { auth: true }),
        apiFetch('/api/admin/properties', { auth: true }),
      ]);
      setAgents(agentRes.agents || []);
      setAllProperties(propRes.properties || []);
    } catch (err) {
      setError(err.message || 'Unable to load advisors.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openAddAgent = () => {
    setEditingAgent(null);
    setForm(EMPTY_AGENT);
    setFormErrors({});
    setAgentModalOpen(true);
  };

  const openEditAgent = (agent) => {
    setEditingAgent(agent);
    setForm({
      name: agent.name || '',
      role: agent.role || 'Residential Advisor',
      email: agent.email || '',
      phone: agent.phone || '',
      avatar: agent.avatar || '',
      bio: agent.bio || '',
      isActive: agent.isActive !== false,
    });
    setFormErrors({});
    setAgentModalOpen(true);
  };

  const handleSaveAgent = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2) errs.name = 'Advisor name is required.';
    if (!isValidEmail(form.email)) errs.email = 'Valid email is required.';
    if (!isValidPhone(form.phone)) errs.phone = 'Valid 10-digit phone number is required.';
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    setSavingAgent(true);
    try {
      if (editingAgent) {
        await apiFetch(`/api/admin/agents/${editingAgent._id}`, {
          method: 'PUT',
          auth: true,
          body: form,
        });
      } else {
        await apiFetch('/api/admin/agents', {
          method: 'POST',
          auth: true,
          body: form,
        });
      }
      setAgentModalOpen(false);
      loadData();
    } catch (err) {
      setFormErrors({ server: err.message || 'Failed to save advisor.' });
    } finally {
      setSavingAgent(false);
    }
  };

  const openAssignModal = (agent) => {
    setAssignModalAgent(agent);
    const assignedIds = allProperties
      .filter((p) => (p.agent?._id || p.agent) === agent._id)
      .map((p) => p._id);
    setSelectedPropertyIds(assignedIds);
  };

  const togglePropertySelection = (propId) => {
    setSelectedPropertyIds((prev) =>
      prev.includes(propId) ? prev.filter((id) => id !== propId) : [...prev, propId]
    );
  };

  const handleSaveAssignments = async () => {
    if (!assignModalAgent) return;
    setSavingAssign(true);
    try {
      await apiFetch(`/api/admin/agents/${assignModalAgent._id}/assign`, {
        method: 'PATCH',
        auth: true,
        body: { propertyIds: selectedPropertyIds },
      });
      setAssignModalAgent(null);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to update assignments.');
    } finally {
      setSavingAssign(false);
    }
  };

  const handleDeleteAgent = async (agent) => {
    if (!window.confirm(`Remove advisor "${agent.name}"? Assigned listings will become unassigned.`)) {
      return;
    }
    try {
      await apiFetch(`/api/admin/agents/${agent._id}`, {
        method: 'DELETE',
        auth: true,
      });
      loadData();
    } catch (err) {
      alert(err.message || 'Unable to delete advisor.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[18px] font-semibold text-[#14171A]">
            Advisors &amp; Property Assignments
          </h1>
          <p className="text-[12.5px] text-[#5E6670]">
            Manage Chennai brokerage advisors and assign portfolio inventory
          </p>
        </div>
        <button
          type="button"
          onClick={openAddAgent}
          className="inline-flex items-center gap-1.5 bg-[#2D537E] hover:bg-[#213E60] text-white text-[12.5px] font-medium px-3.5 py-2 rounded-[4px] transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Advisor
        </button>
      </div>

      {error && (
        <div className="bg-white border border-red-200 rounded-[4px] px-4 py-3 text-[13px] text-[#B91C1C]">
          {error}
        </div>
      )}

      {/* Enterprise Directory Table */}
      <div className="bg-white border border-[#DFE3E8] rounded-[4px] shadow-[0_1px_2px_rgba(16,24,40,0.03)] overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-[13px] text-[#7A828C]">Loading advisors...</div>
        ) : agents.length === 0 ? (
          <div className="p-10 text-center text-[13px] text-[#7A828C]">
            No advisors configured yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DFE3E8] bg-[#FAFAFB] text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5E6670]">
                  <th className="py-2.5 px-4">Advisor</th>
                  <th className="py-2.5 px-3">Contact Details</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Assigned Portfolio</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEFF3] text-[12.5px]">
                {agents.map((agent) => (
                  <tr key={agent._id} className="hover:bg-[#FAFAFB]">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={agent.avatar}
                          alt={agent.name}
                          className="w-10 h-10 object-cover rounded-[3px] border border-[#DFE3E8] shrink-0 bg-[#F4F5F7]"
                        />
                        <div>
                          <p className="font-semibold text-[#14171A]">{agent.name}</p>
                          <p className="text-[11.5px] text-[#5E6670]">{agent.role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[#3C424A]">
                      <p className="tabular-nums">{agent.phone}</p>
                      <p className="text-[11.5px] text-[#7A828C]">{agent.email}</p>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block text-[11px] font-medium px-2 py-0.5 border rounded-[3px] ${
                          agent.isActive
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-[#F4F5F7] text-[#7A828C] border-[#DFE3E8]'
                        }`}
                      >
                        {agent.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-medium text-[#14171A] tabular-nums">
                        {agent.assignedCount}{' '}
                        {agent.assignedCount === 1 ? 'listing' : 'listings'}
                      </p>
                      {agent.assignedProperties?.length > 0 && (
                        <p className="text-[11.5px] text-[#7A828C] truncate max-w-[260px]">
                          {agent.assignedProperties.map((p) => p.title).join(', ')}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openAssignModal(agent)}
                          className="inline-flex items-center gap-1 text-[12px] font-medium text-[#2D537E] bg-white border border-[#D1D5DB] hover:border-[#2D537E] px-2.5 py-1 rounded-[3px] cursor-pointer"
                        >
                          <Building2 className="w-3.5 h-3.5" />
                          Assign
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditAgent(agent)}
                          title="Edit advisor"
                          className="p-1.5 text-[#5E6670] hover:text-[#14171A] hover:bg-[#F4F5F7] rounded-[3px] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAgent(agent)}
                          title="Remove advisor"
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
        )}
      </div>

      {/* Add / Edit Advisor Modal */}
      {agentModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#14171A]/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#DFE3E8] rounded-[4px] shadow-[0_12px_32px_rgba(16,24,40,0.16)] w-full max-w-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#DFE3E8] bg-[#FAFAFB] flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#14171A]">
                {editingAgent ? 'Edit Advisor Profile' : 'Add Advisor'}
              </h2>
              <button
                type="button"
                onClick={() => setAgentModalOpen(false)}
                className="p-1 text-[#5E6670] hover:text-[#14171A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAgent} className="p-5 space-y-4">
              {formErrors.server && (
                <p className="text-[12.5px] text-[#B91C1C] bg-red-50 border border-red-200 px-3 py-2 rounded-[3px]">
                  {formErrors.server}
                </p>
              )}

              <div>
                <label className="block text-[12px] font-medium text-[#3C424A] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 text-[13px] border border-[#D1D5DB] rounded-[4px] focus:border-[#2D537E] focus:outline-none"
                />
                {formErrors.name && (
                  <p className="text-[11.5px] text-[#B91C1C] mt-1">{formErrors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#3C424A] mb-1">
                  Title / Role
                </label>
                <input
                  type="text"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full px-3 py-2 text-[13px] border border-[#D1D5DB] rounded-[4px] focus:border-[#2D537E] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#3C424A] mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 text-[13px] border border-[#D1D5DB] rounded-[4px] focus:border-[#2D537E] focus:outline-none"
                  />
                  {formErrors.email && (
                    <p className="text-[11.5px] text-[#B91C1C] mt-1">{formErrors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#3C424A] mb-1">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 text-[13px] border border-[#D1D5DB] rounded-[4px] focus:border-[#2D537E] focus:outline-none"
                  />
                  {formErrors.phone && (
                    <p className="text-[11.5px] text-[#B91C1C] mt-1">{formErrors.phone}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#3C424A] mb-1">
                  Avatar URL (Optional)
                </label>
                <input
                  type="url"
                  value={form.avatar}
                  onChange={(e) => setForm({ ...form, avatar: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 text-[13px] border border-[#D1D5DB] rounded-[4px] focus:border-[#2D537E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#3C424A] mb-1">
                  Advisor Bio
                </label>
                <textarea
                  rows={2}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="w-full px-3 py-2 text-[13px] border border-[#D1D5DB] rounded-[4px] focus:border-[#2D537E] focus:outline-none"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-[13px] font-medium text-[#14171A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="w-4 h-4 accent-[#2D537E]"
                />
                Advisor Active
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#ECEFF3]">
                <button
                  type="button"
                  onClick={() => setAgentModalOpen(false)}
                  className="px-3.5 py-1.5 text-[12.5px] font-medium border border-[#D1D5DB] rounded-[4px] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingAgent}
                  className="px-4 py-1.5 text-[12.5px] font-medium bg-[#2D537E] hover:bg-[#213E60] text-white rounded-[4px] cursor-pointer"
                >
                  {savingAgent ? 'Saving...' : 'Save Advisor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Properties Modal */}
      {assignModalAgent && (
        <div className="fixed inset-0 z-50 bg-[#14171A]/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#DFE3E8] rounded-[4px] shadow-[0_12px_32px_rgba(16,24,40,0.16)] w-full max-w-xl max-h-[85vh] flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#DFE3E8] bg-[#FAFAFB] flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#2D537E]">
                  Portfolio Assignment
                </p>
                <h2 className="text-[15px] font-semibold text-[#14171A]">
                  Assign Properties to {assignModalAgent.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAssignModalAgent(null)}
                className="p-1 text-[#5E6670] hover:text-[#14171A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {allProperties.map((prop) => {
                const checked = selectedPropertyIds.includes(prop._id);
                return (
                  <label
                    key={prop._id}
                    className={`flex items-center justify-between gap-3 px-3 py-2.5 border rounded-[4px] cursor-pointer transition-colors ${
                      checked
                        ? 'border-[#2D537E] bg-[#2D537E]/5'
                        : 'border-[#DFE3E8] hover:bg-[#FAFAFB]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePropertySelection(prop._id)}
                        className="w-4 h-4 accent-[#2D537E]"
                      />
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-[#14171A] truncate">
                          {prop.title}
                        </p>
                        <p className="text-[11.5px] text-[#7A828C]">
                          {prop.location} · {prop.listingType} · {prop.status}
                        </p>
                      </div>
                    </div>
                    {prop.agent && prop.agent._id !== assignModalAgent._id && (
                      <span className="text-[11px] text-[#7A828C] shrink-0">
                        Current: {prop.agent.name}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>

            <div className="px-5 py-3 border-t border-[#DFE3E8] bg-[#FAFAFB] flex items-center justify-between">
              <span className="text-[12.5px] text-[#5E6670] tabular-nums">
                {selectedPropertyIds.length} properties selected
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAssignModalAgent(null)}
                  className="px-3.5 py-1.5 text-[12.5px] font-medium border border-[#D1D5DB] rounded-[4px] bg-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveAssignments}
                  disabled={savingAssign}
                  className="px-4 py-1.5 text-[12.5px] font-medium bg-[#2D537E] hover:bg-[#213E60] text-white rounded-[4px] cursor-pointer"
                >
                  {savingAssign ? 'Updating...' : 'Save Assignments'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
