import React, { useState, useMemo } from 'react';
import {
  Search,
  Grid3X3,
  List,
  Plus,
  Edit2,
  Trash2,
  Eye,
  MoreVertical,
  Building2,
  Clock,
  CheckCircle2,
  XCircle,
  UserCheck,
  Filter,
  Mail,
  Briefcase,
  ArrowUpDown,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { vendors as initialVendors } from '../data/mock-data';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card, { CardBody } from '../components/ui/Card';
import Avatar from '../components/ui/Avatar';
import Modal, { ModalHeader, ModalBody, ModalFooter } from '../components/ui/Modal';
import DropdownMenu from '../components/ui/DropdownMenu';
import SearchInput from '../components/ui/SearchInput';

const departments = ['Taxation', 'Legal', 'Registration', 'Compliance', 'Documentation', 'Licensing', 'Advisory'];


const departmentBadgeVariant = (dept) => {
  const map = {
    Taxation: 'info',
    Legal: 'purple',
    Registration: 'success',
    Compliance: 'warning',
    Documentation: 'neutral',
    Licensing: 'danger',
    Advisory: 'info',
  };
  return map[dept] || 'neutral';
};

const statusBadge = (s) => {
  if (s === 'active') return <Badge variant="success" dot>Active</Badge>;
  if (s === 'inactive') return <Badge variant="neutral" dot>Inactive</Badge>;
  return <Badge variant="warning" dot>On Leave</Badge>;
};

const emptyForm = { name: '', email: '', phone: '', designation: '', department: '', status: 'active' };

function SortHeader({ label, sortKey, currentSortKey, currentSortDir, onSort }) {
  return (
    <th
      className={cn(
        'cursor-pointer select-none px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
      )}
      onClick={() => onSort(sortKey)}
    >
      <div className="flex items-center gap-1">
        {label}
        <ArrowUpDown
          className={cn(
            'h-3 w-3',
            currentSortKey === sortKey ? 'text-blue-500' : 'text-gray-300 dark:text-gray-600'
          )}
        />
      </div>
    </th>
  );
}

export default function VendorManagement() {
  const [vendorList, setVendorList] = useState(initialVendors);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [filters, setFilters] = useState({ status: 'all', department: 'all', approvalRate: 'all' });
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [modalMode, setModalMode] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [sortKey, setSortKey] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());

  const filtered = useMemo(() => {
    let result = vendorList;

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (v) =>
          v.name.toLowerCase().includes(q) ||
          v.email.toLowerCase().includes(q) ||
          v.designation.toLowerCase().includes(q) ||
          v.department.toLowerCase().includes(q)
      );
    }

    if (filters.status !== 'all') result = result.filter((v) => v.status === filters.status);
    if (filters.department !== 'all') result = result.filter((v) => v.department === filters.department);

    if (filters.approvalRate === 'high') result = result.filter((v) => v.approvalRate >= 90);
    else if (filters.approvalRate === 'medium') result = result.filter((v) => v.approvalRate >= 75 && v.approvalRate < 90);
    else if (filters.approvalRate === 'low') result = result.filter((v) => v.approvalRate < 75);

    result = [...result].sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case 'name': cmp = a.name.localeCompare(b.name); break;
        case 'designation': cmp = a.designation.localeCompare(b.designation); break;
        case 'department': cmp = a.department.localeCompare(b.department); break;
        case 'activeTasks': cmp = a.activeTasks - b.activeTasks; break;
        case 'approvalRate': cmp = a.approvalRate - b.approvalRate; break;
        case 'avgResponseTime': cmp = parseFloat(a.avgResponseTime) - parseFloat(b.avgResponseTime); break;
        case 'status': cmp = a.status.localeCompare(b.status); break;
        default: cmp = 0;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [vendorList, search, filters, sortKey, sortDir]);

  const handleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const openAdd = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setModalMode('add');
  };

  const openEdit = (v) => {
    setFormData({
      name: v.name,
      email: v.email,
      phone: '',
      designation: v.designation,
      department: v.department,
      status: v.status,
    });
    setEditingId(v.id);
    setModalMode('edit');
  };

  const openDetail = (v) => {
    setSelectedVendor(v);
    setModalMode('detail');
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedVendor(null);
    setEditingId(null);
  };

  const handleSave = () => {
    if (modalMode === 'add') {
      const newVendor = {
        id: `VEN-${String(vendorList.length + 1).padStart(3, '0')}`,
        name: formData.name,
        email: formData.email,
        designation: formData.designation,
        photo: formData.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase(),
        activeTasks: 0,
        approvalRate: 0,
        avgResponseTime: '0 hrs',
        status: formData.status,
        department: formData.department,
      };
      setVendorList((prev) => [newVendor, ...prev]);
    } else if (modalMode === 'edit' && editingId) {
      setVendorList((prev) =>
        prev.map((v) =>
          v.id === editingId
            ? { ...v, name: formData.name, email: formData.email, designation: formData.designation, department: formData.department, status: formData.status }
            : v
        )
      );
    }
    closeModal();
  };

  const handleDelete = (id) => setVendorList((prev) => prev.filter((v) => v.id !== id));

  const activeFiltersCount = [filters.status !== 'all', filters.department !== 'all', filters.approvalRate !== 'all'].filter(Boolean).length;

  const toggleAll = () => {
    if (selectedIds.size === filtered.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(filtered.map((v) => v.id)));
  };

  const toggleOne = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const VendorCard = ({ vendor }) => (
    <Card variant="elevated" className="group transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <CardBody className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar name={vendor.name} size="lg" />
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{vendor.name}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{vendor.designation}</p>
            </div>
          </div>
          <DropdownMenu
            trigger={
              <button className="rounded-lg p-1.5 text-gray-400 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-gray-100 dark:hover:bg-gray-700">
                <MoreVertical className="h-4 w-4" />
              </button>
            }
            items={[
              { label: 'View Profile', icon: <Eye className="h-4 w-4" />, onClick: () => openDetail(vendor) },
              { label: 'Edit', icon: <Edit2 className="h-4 w-4" />, onClick: () => openEdit(vendor) },
              { label: 'Assign Workflow', icon: <UserCheck className="h-4 w-4" />, onClick: () => { alert('Assign workflow to ' + vendor.name); } },
              {
                label: vendor.status === 'active' ? 'Disable' : 'Enable',
                icon: vendor.status === 'active' ? <XCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />,
                onClick: () => { alert(vendor.name + ' status toggled!'); },
              },
              'separator',
              { label: 'Delete', icon: <Trash2 className="h-4 w-4" />, danger: true, onClick: () => handleDelete(vendor.id) },
            ]}
            align="right"
          />
        </div>

        <div className="mt-3">
          <Badge variant={departmentBadgeVariant(vendor.department)}>{vendor.department}</Badge>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-gray-50 p-2 dark:bg-gray-700/50">
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{vendor.activeTasks}</p>
            <p className="text-xs text-gray-500">Active Tasks</p>
          </div>
          <div className="rounded-lg bg-gray-50 p-2 dark:bg-gray-700/50">
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{vendor.approvalRate}%</p>
            <p className="text-xs text-gray-500">Approval</p>
          </div>
          <div className="rounded-lg bg-gray-50 p-2 dark:bg-gray-700/50">
            <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{vendor.avgResponseTime}</p>
            <p className="text-xs text-gray-500">Avg Time</p>
          </div>
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Approval Rate</span>
            <span>{vendor.approvalRate}%</span>
          </div>
          <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-500',
                vendor.approvalRate >= 90 ? 'bg-green-500' : vendor.approvalRate >= 75 ? 'bg-amber-500' : 'bg-red-500'
              )}
              style={{ width: `${vendor.approvalRate}%` }}
            />
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between">
          {statusBadge(vendor.status)}
          <div className="flex gap-1">
            <button onClick={() => openDetail(vendor)} className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-blue-600 dark:hover:bg-gray-700">
              <Eye className="h-4 w-4" />
            </button>
            <button onClick={() => openEdit(vendor)} className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-amber-600 dark:hover:bg-gray-700">
              <Edit2 className="h-4 w-4" />
            </button>
            <button onClick={() => handleDelete(vendor.id)} className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-red-600 dark:hover:bg-gray-700">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </CardBody>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8 dark:bg-gray-900">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 sm:text-3xl">Vendor Management</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage your vendor directory and assignments &middot; {vendorList.length} vendors
          </p>
        </div>
        <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={openAdd}>
          Add Vendor
        </Button>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Search vendors..." className="w-full sm:w-72" />
          <div className="relative">
            <Button
              variant="outline"
              size="sm"
              icon={<Filter className="h-4 w-4" />}
              onClick={() => setShowFilters(!showFilters)}
              className={cn(showFilters && 'border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-900/20')}
            >
              Filters
              {activeFiltersCount > 0 && (
                <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] text-white">
                  {activeFiltersCount}
                </span>
              )}
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500 dark:text-gray-400">View:</span>
          <div className="flex rounded-lg border border-gray-200 bg-white p-0.5 dark:border-gray-700 dark:bg-gray-800">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                viewMode === 'grid'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200'
              )}
            >
              <Grid3X3 className="h-4 w-4" />
              Grid
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={cn(
                'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                viewMode === 'table'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200'
              )}
            >
              <List className="h-4 w-4" />
              Table
            </button>
          </div>
        </div>
      </div>

      {showFilters && (
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex flex-wrap gap-4">
            <div className="min-w-[160px]">
              <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              >
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="min-w-[160px]">
              <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Department</label>
              <select
                value={filters.department}
                onChange={(e) => setFilters((f) => ({ ...f, department: e.target.value }))}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              >
                <option value="all">All</option>
                {departments.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div className="min-w-[160px]">
              <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Approval Rate</label>
              <select
                value={filters.approvalRate}
                onChange={(e) => setFilters((f) => ({ ...f, approvalRate: e.target.value }))}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              >
                <option value="all">All</option>
                <option value="high">High (90%+)</option>
                <option value="medium">Medium (75-89%)</option>
                <option value="low">Low (under 75%)</option>
              </select>
            </div>
            {activeFiltersCount > 0 && (
              <button
                onClick={() => setFilters({ status: 'all', department: 'all', approvalRate: 'all' })}
                className="self-end rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700"
              >
                Clear All
              </button>
            )}
          </div>
        </div>
      )}

      <div className="mb-4 text-sm text-gray-500 dark:text-gray-400">Showing {filtered.length} of {vendorList.length} vendors</div>

      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 gap-5 transition-all duration-300 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((vendor) => (
            <VendorCard key={vendor.id} vendor={vendor} />
          ))}
        </div>
      )}

      {viewMode === 'table' && (
        <div className="transition-all duration-300">
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300"
                        checked={selectedIds.size === filtered.length && filtered.length > 0}
                        onChange={toggleAll}
                      />
                    </th>
                    <SortHeader label="Name" sortKey="name" currentSortKey={sortKey} currentSortDir={sortDir} onSort={handleSort} />
                    <SortHeader label="Designation" sortKey="designation" currentSortKey={sortKey} currentSortDir={sortDir} onSort={handleSort} />
                    <SortHeader label="Department" sortKey="department" currentSortKey={sortKey} currentSortDir={sortDir} onSort={handleSort} />
                    <SortHeader label="Tasks" sortKey="activeTasks" currentSortKey={sortKey} currentSortDir={sortDir} onSort={handleSort} />
                    <SortHeader label="Approval" sortKey="approvalRate" currentSortKey={sortKey} currentSortDir={sortDir} onSort={handleSort} />
                    <SortHeader label="Avg Time" sortKey="avgResponseTime" currentSortKey={sortKey} currentSortDir={sortDir} onSort={handleSort} />
                    <SortHeader label="Status" sortKey="status" currentSortKey={sortKey} currentSortDir={sortDir} onSort={handleSort} />
                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filtered.map((vendor) => (
                    <tr key={vendor.id} className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/30">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          className="rounded border-gray-300"
                          checked={selectedIds.has(vendor.id)}
                          onChange={() => toggleOne(vendor.id)}
                        />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={vendor.name} size="sm" />
                          <div>
                            <p className="font-medium text-gray-900 dark:text-gray-100">{vendor.name}</p>
                            <p className="text-xs text-gray-500">{vendor.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{vendor.designation}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <Badge variant={departmentBadgeVariant(vendor.department)}>{vendor.department}</Badge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-100">{vendor.activeTasks}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-16 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                            <div
                              className={cn(
                                'h-full rounded-full',
                                vendor.approvalRate >= 90 ? 'bg-green-500' : vendor.approvalRate >= 75 ? 'bg-amber-500' : 'bg-red-500'
                              )}
                              style={{ width: `${vendor.approvalRate}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-700 dark:text-gray-300">{vendor.approvalRate}%</span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{vendor.avgResponseTime}</td>
                      <td className="whitespace-nowrap px-4 py-3">{statusBadge(vendor.status)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => openDetail(vendor)} className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-blue-600 dark:hover:bg-gray-700">
                            <Eye className="h-4 w-4" />
                          </button>
                          <button onClick={() => openEdit(vendor)} className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-amber-600 dark:hover:bg-gray-700">
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleDelete(vendor.id)} className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-red-600 dark:hover:bg-gray-700">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16">
          <Building2 className="h-12 w-12 text-gray-300 dark:text-gray-600" />
          <p className="mt-4 text-lg font-medium text-gray-500 dark:text-gray-400">No vendors found</p>
          <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">Try adjusting your search or filters</p>
        </div>
      )}

      <Modal
        open={modalMode === 'add' || modalMode === 'edit'}
        onClose={closeModal}
        title={modalMode === 'add' ? 'Add New Vendor' : 'Edit Vendor'}
        footer={
          <>
            <Button variant="ghost" onClick={closeModal}>Cancel</Button>
            <Button variant="primary" onClick={handleSave} disabled={!formData.name || !formData.email || !formData.department}>
              {modalMode === 'add' ? 'Add Vendor' : 'Save Changes'}
            </Button>
          </>
        }
      >
        <ModalBody>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData((f) => ({ ...f, name: e.target.value }))}
                placeholder="Enter vendor name"
                className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData((f) => ({ ...f, email: e.target.value }))}
                placeholder="vendor@example.com"
                className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData((f) => ({ ...f, phone: e.target.value }))}
                placeholder="+91 98765 43210"
                className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Designation</label>
              <input
                type="text"
                value={formData.designation}
                onChange={(e) => setFormData((f) => ({ ...f, designation: e.target.value }))}
                placeholder="e.g. Senior Consultant"
                className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Department</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData((f) => ({ ...f, department: e.target.value }))}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              >
                <option value="">Select department</option>
                {departments.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
              <div className="flex gap-3">
                <button
                  onClick={() => setFormData((f) => ({ ...f, status: 'active' }))}
                  className={cn(
                    'flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
                    formData.status === 'active'
                      ? 'border-green-500 bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                      : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400'
                  )}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Active
                </button>
                <button
                  onClick={() => setFormData((f) => ({ ...f, status: 'inactive' }))}
                  className={cn(
                    'flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
                    formData.status === 'inactive'
                      ? 'border-gray-500 bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                      : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400'
                  )}
                >
                  <XCircle className="h-4 w-4" />
                  Inactive
                </button>
              </div>
            </div>
          </div>
        </ModalBody>
      </Modal>

      <Modal
        open={modalMode === 'detail'}
        onClose={closeModal}
        className="max-w-2xl"
        footer={
          <>
            <Button variant="ghost" onClick={closeModal}>Close</Button>
            <Button variant="primary" icon={<Edit2 className="h-4 w-4" />} onClick={() => { if (selectedVendor) openEdit(selectedVendor); }}>
              Edit Vendor
            </Button>
          </>
        }
      >
        {selectedVendor && (
          <>
            <ModalHeader onClose={closeModal}>Vendor Profile</ModalHeader>
            <ModalBody>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <Avatar name={selectedVendor.name} size="lg" />
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">{selectedVendor.name}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{selectedVendor.designation}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <Badge variant={departmentBadgeVariant(selectedVendor.department)}>{selectedVendor.department}</Badge>
                      {statusBadge(selectedVendor.status)}
                    </div>
                  </div>
                </div>

                <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700/50">
                  <h4 className="mb-3 text-sm font-semibold text-gray-700 dark:text-gray-300">Contact Information</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Mail className="h-4 w-4 text-gray-400" />
                      {selectedVendor.email}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Briefcase className="h-4 w-4 text-gray-400" />
                      {selectedVendor.department} Department
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Building2 className="h-4 w-4 text-gray-400" />
                      Vendor ID: {selectedVendor.id}
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="mb-3 text-sm font-semibold text-gray-700 dark:text-gray-300">Performance Metrics</h4>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-lg border border-gray-200 p-3 text-center dark:border-gray-700">
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{selectedVendor.activeTasks}</p>
                      <p className="text-xs text-gray-500">Active Tasks</p>
                    </div>
                    <div className="rounded-lg border border-gray-200 p-3 text-center dark:border-gray-700">
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{selectedVendor.approvalRate}%</p>
                      <p className="text-xs text-gray-500">Approval Rate</p>
                    </div>
                    <div className="rounded-lg border border-gray-200 p-3 text-center dark:border-gray-700">
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{selectedVendor.avgResponseTime}</p>
                      <p className="text-xs text-gray-500">Avg Response</p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>Overall Performance</span>
                      <span>{selectedVendor.approvalRate}%</span>
                    </div>
                    <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all duration-700',
                          selectedVendor.approvalRate >= 90
                            ? 'bg-green-500'
                            : selectedVendor.approvalRate >= 75
                              ? 'bg-amber-500'
                              : 'bg-red-500'
                        )}
                        style={{ width: `${selectedVendor.approvalRate}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="mb-3 text-sm font-semibold text-gray-700 dark:text-gray-300">Assigned Workflows</h4>
                  <div className="space-y-2">
                    {['GST Registration Review', 'PAN Card Processing'].map((wf, i) => (
                      <div key={i} className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3 dark:border-gray-700">
                        <div className="flex items-center gap-3">
                          <div className={cn('flex h-8 w-8 items-center justify-center rounded-full', i === 0 ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600')}>
                            {i === 0 ? <Clock className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{wf}</p>
                            <p className="text-xs text-gray-500">{i === 0 ? '3 pending submissions' : '2 completed this week'}</p>
                          </div>
                        </div>
                        <Badge variant={i === 0 ? 'warning' : 'success'}>{i === 0 ? 'In Progress' : 'Completed'}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ModalBody>
          </>
        )}
      </Modal>
    </div>
  );
}

