import React, { useState } from 'react';
import { Plus, ChevronDown, ChevronRight, FolderOpen, FileText, X } from 'lucide-react';
import Card, { CardBody } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Modal, { ModalHeader, ModalBody, ModalFooter } from '../components/ui/Modal';
import Input from '../components/ui/Input';
import SearchInput from '../components/ui/SearchInput';
import { cn } from '../lib/utils';

const mockGroups = [
  {
    id: 'g1',
    name: 'Tax & Compliance',
    description: 'All tax registration and compliance related forms',
    forms: [
      { id: 'f1', name: 'GST Registration', status: 'active' },
      { id: 'f2', name: 'PAN Card Application', status: 'active' },
      { id: 'f3', name: 'ITR Filing', status: 'draft' },
    ],
  },
  {
    id: 'g2',
    name: 'Business Registration',
    description: 'Forms for registering and incorporating businesses',
    forms: [
      { id: 'f4', name: 'Company Registration', status: 'active' },
      { id: 'f5', name: 'Partnership Deed', status: 'active' },
      { id: 'f6', name: 'MSME Registration', status: 'active' },
    ],
  },
  {
    id: 'g3',
    name: 'Licensing',
    description: 'License and permit application forms',
    forms: [
      { id: 'f7', name: 'FSSAI License', status: 'active' },
      { id: 'f8', name: 'Import License', status: 'draft' },
    ],
  },
  {
    id: 'g4',
    name: 'Intellectual Property',
    description: 'Trademark, copyright and patent forms',
    forms: [
      { id: 'f9', name: 'Trademark Registration', status: 'active' },
    ],
  },
];

const allAvailableForms = [
  { id: 'f1', name: 'GST Registration', status: 'active' },
  { id: 'f2', name: 'PAN Card Application', status: 'active' },
  { id: 'f3', name: 'Company Registration', status: 'active' },
  { id: 'f4', name: 'FSSAI License', status: 'active' },
  { id: 'f5', name: 'Trademark Registration', status: 'active' },
  { id: 'f6', name: 'MSME Registration', status: 'active' },
  { id: 'f7', name: 'Partnership Deed', status: 'draft' },
  { id: 'f8', name: 'Import License', status: 'active' },
  { id: 'f9', name: 'ITR Filing', status: 'draft' },
  { id: 'f10', name: 'Aadhaar Correction', status: 'active' },
];

export default function FormGroups() {
  const [groups, setGroups] = useState(mockGroups);
  const [expandedGroups, setExpandedGroups] = useState(new Set());
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', selectedFormIds: [] });

  const filteredGroups = groups.filter(
    (g) =>
      g.name.toLowerCase().includes(search.toLowerCase()) ||
      g.description.toLowerCase().includes(search.toLowerCase())
  );

  const totalSubmissions = groups.reduce((sum, g) => sum + g.forms.length * 127, 0);

  const toggleExpand = (groupId) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      next.has(groupId) ? next.delete(groupId) : next.add(groupId);
      return next;
    });
  };

  const openCreateModal = () => {
    setEditingGroup(null);
    setFormData({ name: '', description: '', selectedFormIds: [] });
    setShowCreateModal(true);
  };

  const openEditModal = (group) => {
    setEditingGroup(group);
    setFormData({
      name: group.name,
      description: group.description,
      selectedFormIds: group.forms.map((f) => f.id),
    });
    setShowCreateModal(true);
  };

  const saveGroup = () => {
    const selectedForms = allAvailableForms.filter((f) => formData.selectedFormIds.includes(f.id));

    if (editingGroup) {
      setGroups((prev) =>
        prev.map((g) =>
          g.id === editingGroup.id
            ? { ...g, name: formData.name, description: formData.description, forms: selectedForms }
            : g
        )
      );
    } else {
      setGroups((prev) => [...prev, { id: `g${Date.now()}`, name: formData.name, description: formData.description, forms: selectedForms }]);
    }

    setShowCreateModal(false);
  };

  const deleteGroup = (groupId) => setGroups((prev) => prev.filter((g) => g.id !== groupId));

  const toggleFormSelection = (formId) => {
    setFormData((prev) => ({
      ...prev,
      selectedFormIds: prev.selectedFormIds.includes(formId)
        ? prev.selectedFormIds.filter((id) => id !== formId)
        : [...prev.selectedFormIds, formId],
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Form Groups</h1>
          <p className="mt-1 text-sm text-gray-500">Organize forms into logical groups for better management</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={openCreateModal}>
          Create Group
        </Button>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <FolderOpen className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{groups.length}</p>
              <p className="text-sm text-gray-500">Total Groups</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-600">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{groups.reduce((sum, g) => sum + g.forms.length, 0)}</p>
              <p className="text-sm text-gray-500">Total Forms</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{totalSubmissions.toLocaleString()}</p>
              <p className="text-sm text-gray-500">Total Submissions</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <SearchInput value={search} onChange={setSearch} placeholder="Search groups..." className="w-full sm:w-80" />
      </div>

      <div className="space-y-4">
        {filteredGroups.map((group) => {
          const isExpanded = expandedGroups.has(group.id);

          return (
            <Card key={group.id} variant="elevated" className="overflow-hidden">
              <div
                className="flex cursor-pointer items-center justify-between px-6 py-4 transition-colors hover:bg-gray-50"
                onClick={() => toggleExpand(group.id)}
              >
                <div className="flex items-center gap-4">
                  <div className={cn('transition-transform', isExpanded && 'rotate-90')}>
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <FolderOpen className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-gray-900">{group.name}</h3>
                    <p className="text-sm text-gray-500">{group.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">{group.forms.length}</p>
                    <p className="text-xs text-gray-500">forms</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">{group.forms.length * 127}</p>
                    <p className="text-xs text-gray-500">submissions</p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditModal(group);
                      }}
                      className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteGroup(group.id);
                      }}
                      className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-gray-100 bg-gray-50 px-6 py-4">
                  <div className="space-y-2">
                    {group.forms.map((form) => (
                      <div key={form.id} className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-3">
                        <div className="flex items-center gap-3">
                          <FileText className="h-4 w-4 text-gray-400" />
                          <span className="text-sm font-medium text-gray-700">{form.name}</span>
                        </div>
                        <Badge variant={form.status === 'active' ? 'success' : 'warning'} dot>
                          {form.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {filteredGroups.length === 0 && (
        <div className="py-16 text-center">
          <FolderOpen className="mx-auto mb-4 h-12 w-12 text-gray-300" />
          <p className="text-gray-500">No groups found</p>
        </div>
      )}

      <Modal open={showCreateModal} onClose={() => setShowCreateModal(false)} title={editingGroup ? 'Edit Group' : 'Create Group'}>
        <ModalBody className="space-y-4">
          <Input label="Group Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Tax & Compliance" />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Group description"
              rows={3}
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">Assign Forms</label>
            <div className="max-h-48 space-y-1 overflow-y-auto rounded-lg border border-gray-200 p-2">
              {allAvailableForms.map((form) => (
                <label
                  key={form.id}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-gray-50',
                    formData.selectedFormIds.includes(form.id) && 'bg-indigo-50'
                  )}
                >
                  <input
                    type="checkbox"
                    checked={formData.selectedFormIds.includes(form.id)}
                    onChange={() => toggleFormSelection(form.id)}
                    className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <FileText className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-700">{form.name}</span>
                </label>
              ))}
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setShowCreateModal(false)}>Cancel</Button>
          <Button onClick={saveGroup} disabled={!formData.name.trim()}>
            {editingGroup ? 'Save Changes' : 'Create Group'}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}

