import React, { useState } from 'react';
import {
  Plus,
  Search,
  MoreVertical,
  FileText,
  Edit2,
  Copy,
  Archive,
  Trash2,
  Eye,
  GripVertical,
  X,
} from 'lucide-react';
import Card, { CardBody } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Modal, { ModalHeader, ModalBody, ModalFooter } from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import SearchInput from '../components/ui/SearchInput';
import { cn } from '../lib/utils';

interface FormField {
  id: string;
  name: string;
  type: 'text' | 'number' | 'file' | 'date' | 'dropdown';
  required: boolean;
}

interface Form {
  id: string;
  name: string;
  description: string;
  category: string;
  fields: FormField[];
  submissions: number;
  status: 'active' | 'draft' | 'archived';
  createdAt: string;
}

const mockForms: Form[] = [
  { id: 'f1', name: 'GST Registration', description: 'Register for Goods and Services Tax', category: 'Taxation', fields: [{ id: '1', name: 'Business Name', type: 'text', required: true }, { id: '2', name: 'PAN Number', type: 'text', required: true }, { id: '3', name: 'Turnover', type: 'number', required: false }], submissions: 342, status: 'active', createdAt: '2026-01-15' },
  { id: 'f2', name: 'PAN Card Application', description: 'Apply for new Permanent Account Number', category: 'Identity', fields: [{ id: '1', name: 'Full Name', type: 'text', required: true }, { id: '2', name: 'Date of Birth', type: 'date', required: true }, { id: '3', name: 'Photo', type: 'file', required: true }], submissions: 256, status: 'active', createdAt: '2026-02-10' },
  { id: 'f3', name: 'Company Registration', description: 'Register a new private limited company', category: 'Business', fields: [{ id: '1', name: 'Company Name', type: 'text', required: true }, { id: '2', name: 'Registered Address', type: 'text', required: true }, { id: '3', name: 'Directors', type: 'number', required: true }, { id: '4', name: 'MOA Document', type: 'file', required: true }], submissions: 189, status: 'active', createdAt: '2026-01-20' },
  { id: 'f4', name: 'FSSAI License', description: 'Food safety certification application', category: 'Licensing', fields: [{ id: '1', name: 'Business Type', type: 'dropdown', required: true }, { id: '2', name: 'Food Category', type: 'dropdown', required: true }, { id: '3', name: 'Capacity', type: 'number', required: false }], submissions: 124, status: 'draft', createdAt: '2026-03-05' },
  { id: 'f5', name: 'Trademark Registration', description: 'Register your brand trademark', category: 'Legal', fields: [{ id: '1', name: 'Brand Name', type: 'text', required: true }, { id: '2', name: 'Logo', type: 'file', required: true }, { id: '3', name: 'Class', type: 'dropdown', required: true }], submissions: 98, status: 'active', createdAt: '2026-02-28' },
  { id: 'f6', name: 'MSME Registration', description: 'Udyam registration for MSMEs', category: 'Business', fields: [{ id: '1', name: 'Aadhaar Number', type: 'text', required: true }, { id: '2', name: 'Business Type', type: 'dropdown', required: true }], submissions: 167, status: 'archived', createdAt: '2025-12-10' },
];

const categories = ['Taxation', 'Identity', 'Business', 'Licensing', 'Legal'];
const fieldTypes: { value: FormField['type']; label: string }[] = [
  { value: 'text', label: 'Text Input' },
  { value: 'number', label: 'Number' },
  { value: 'file', label: 'File Upload' },
  { value: 'date', label: 'Date' },
  { value: 'dropdown', label: 'Dropdown' },
];

const statusConfig: Record<string, { variant: 'success' | 'warning' | 'neutral'; label: string }> = {
  active: { variant: 'success', label: 'Active' },
  draft: { variant: 'warning', label: 'Draft' },
  archived: { variant: 'neutral', label: 'Archived' },
};

const Forms: React.FC = () => {
  const [forms, setForms] = useState(mockForms);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'draft' | 'archived'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingForm, setEditingForm] = useState<Form | null>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [previewForm, setPreviewForm] = useState<Form | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    fields: [] as FormField[],
  });
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState<FormField['type']>('text');

  const filteredForms = forms.filter((f) => {
    const matchesFilter = filter === 'all' || f.status === filter;
    const matchesSearch = f.name.toLowerCase().includes(search.toLowerCase()) || f.description.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const openCreateModal = () => {
    setEditingForm(null);
    setFormData({ name: '', description: '', category: '', fields: [] });
    setShowCreateModal(true);
  };

  const openEditModal = (form: Form) => {
    setEditingForm(form);
    setFormData({ name: form.name, description: form.description, category: form.category, fields: [...form.fields] });
    setShowCreateModal(true);
    setActiveMenu(null);
  };

  const saveForm = () => {
    if (editingForm) {
      setForms((prev) => prev.map((f) => (f.id === editingForm.id ? { ...f, ...formData } : f)));
    } else {
      const newForm: Form = {
        id: `f${Date.now()}`,
        ...formData,
        submissions: 0,
        status: 'draft',
        createdAt: new Date().toISOString().split('T')[0],
      };
      setForms((prev) => [...prev, newForm]);
    }
    setShowCreateModal(false);
  };

  const addField = () => {
    if (!newFieldName.trim()) return;
    setFormData((prev) => ({
      ...prev,
      fields: [...prev.fields, { id: `field-${Date.now()}`, name: newFieldName, type: newFieldType, required: false }],
    }));
    setNewFieldName('');
  };

  const removeField = (fieldId: string) => {
    setFormData((prev) => ({ ...prev, fields: prev.fields.filter((f) => f.id !== fieldId) }));
  };

  const duplicateForm = (form: Form) => {
    const dup: Form = { ...form, id: `f${Date.now()}`, name: `${form.name} (Copy)`, submissions: 0, status: 'draft' };
    setForms((prev) => [...prev, dup]);
    setActiveMenu(null);
  };

  const archiveForm = (formId: string) => {
    setForms((prev) => prev.map((f) => (f.id === formId ? { ...f, status: 'archived' as const } : f)));
    setActiveMenu(null);
  };

  const deleteForm = (formId: string) => {
    setForms((prev) => prev.filter((f) => f.id !== formId));
    setActiveMenu(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Forms</h1>
          <p className="mt-1 text-sm text-gray-500">Create and manage your service forms</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={openCreateModal}>
          Create New Form
        </Button>
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(['all', 'active', 'draft', 'archived'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                filter === f ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              )}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <SearchInput value={search} onChange={setSearch} placeholder="Search forms..." className="w-full sm:w-72" />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filteredForms.map((form) => (
          <Card key={form.id} variant="elevated" className="relative transition-transform duration-200 hover:scale-[1.02]">
            <CardBody className="p-6">
              <div className="mb-4 flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="relative">
                  <button
                    onClick={() => setActiveMenu(activeMenu === form.id ? null : form.id)}
                    className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>
                  {activeMenu === form.id && (
                    <div className="absolute right-0 top-full z-10 mt-1 w-44 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                      <button onClick={() => openEditModal(form)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <Edit2 className="h-4 w-4" /> Edit
                      </button>
                      <button onClick={() => { setPreviewForm(form); setActiveMenu(null); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <Eye className="h-4 w-4" /> Preview
                      </button>
                      <button onClick={() => duplicateForm(form)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <Copy className="h-4 w-4" /> Duplicate
                      </button>
                      <button onClick={() => archiveForm(form.id)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                        <Archive className="h-4 w-4" /> Archive
                      </button>
                      <button onClick={() => deleteForm(form.id)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                        <Trash2 className="h-4 w-4" /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <h3 className="mb-1 text-lg font-semibold text-gray-900">{form.name}</h3>
              <p className="mb-4 text-sm text-gray-500 line-clamp-2">{form.description}</p>
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant={statusConfig[form.status].variant} dot>
                  {statusConfig[form.status].label}
                </Badge>
                <span className="text-xs text-gray-400">{form.fields.length} fields</span>
                <span className="text-xs text-gray-400">{form.submissions} submissions</span>
              </div>
              <div className="mt-3 flex items-center gap-1.5">
                <GripVertical className="h-3.5 w-3.5 text-gray-300" />
                <span className="text-xs text-gray-400">{form.category}</span>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      {filteredForms.length === 0 && (
        <div className="py-16 text-center">
          <FileText className="mx-auto mb-4 h-12 w-12 text-gray-300" />
          <p className="text-gray-500">No forms found matching your criteria</p>
        </div>
      )}

      <Modal open={showCreateModal} onClose={() => setShowCreateModal(false)} title={editingForm ? 'Edit Form' : 'Create New Form'}>
        <ModalBody className="space-y-4">
          <Input label="Form Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. GST Registration" />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Brief description of the form"
              rows={3}
              className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <Select
            label="Category"
            placeholder="Select category"
            value={formData.category}
            onChange={(v) => setFormData({ ...formData, category: v })}
            options={categories.map((c) => ({ value: c, label: c }))}
          />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Fields</label>
            <div className="space-y-2">
              {formData.fields.map((field) => (
                <div key={field.id} className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
                  <GripVertical className="h-4 w-4 text-gray-300" />
                  <span className="flex-1 text-sm text-gray-700">{field.name}</span>
                  <Badge variant="info" className="text-[10px]">{field.type}</Badge>
                  {field.required && <Badge variant="warning" className="text-[10px]">Required</Badge>}
                  <button onClick={() => removeField(field.id)} className="rounded p-0.5 text-gray-400 hover:text-red-500">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                value={newFieldName}
                onChange={(e) => setNewFieldName(e.target.value)}
                placeholder="Field name"
                className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                onKeyDown={(e) => e.key === 'Enter' && addField()}
              />
              <select
                value={newFieldType}
                onChange={(e) => setNewFieldType(e.target.value as FormField['type'])}
                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {fieldTypes.map((ft) => (
                  <option key={ft.value} value={ft.value}>{ft.label}</option>
                ))}
              </select>
              <Button size="sm" variant="secondary" onClick={addField}>Add</Button>
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setShowCreateModal(false)}>Cancel</Button>
          <Button onClick={saveForm} disabled={!formData.name.trim()}>
            {editingForm ? 'Save Changes' : 'Create Form'}
          </Button>
        </ModalFooter>
      </Modal>

      <Modal open={!!previewForm} onClose={() => setPreviewForm(null)} title="Form Preview">
        <ModalBody>
          {previewForm && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{previewForm.name}</h3>
                <p className="text-sm text-gray-500">{previewForm.description}</p>
              </div>
              <div className="space-y-3">
                {previewForm.fields.map((field) => (
                  <div key={field.id}>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      {field.name} {field.required && <span className="text-red-500">*</span>}
                    </label>
                    {field.type === 'text' && <input disabled placeholder="Text input" className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm" />}
                    {field.type === 'number' && <input disabled type="number" placeholder="Number" className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm" />}
                    {field.type === 'date' && <input disabled type="date" className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm" />}
                    {field.type === 'file' && <div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center text-sm text-gray-400">Click or drag to upload</div>}
                    {field.type === 'dropdown' && <div className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-400">Select an option...</div>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </ModalBody>
      </Modal>
    </div>
  );
};

export default Forms;
