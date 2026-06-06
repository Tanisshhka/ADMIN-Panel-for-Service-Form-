import React, { useState } from 'react';
import { Plus, MoreVertical, Eye, Edit2, Copy, Trash2, FileText, Workflow, Mail } from 'lucide-react';
import Card, { CardBody } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Modal, { ModalHeader, ModalBody, ModalFooter } from '../components/ui/Modal';
import SearchInput from '../components/ui/SearchInput';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';

const mockTemplates = [
  { id: 't1', name: 'GST Registration Form', type: 'form', description: 'Standard GST registration form template with all required fields for new businesses', usageCount: 45, lastModified: '2026-06-01', gradient: 'from-indigo-500 to-purple-600' },
  { id: 't2', name: 'PAN Application Form', type: 'form', description: 'PAN card application template for individuals and entities', usageCount: 38, lastModified: '2026-05-28', gradient: 'from-blue-500 to-cyan-600' },
  { id: 't3', name: 'Document Approval Flow', type: 'workflow', description: 'Multi-step document review and approval workflow with escalation', usageCount: 62, lastModified: '2026-06-03', gradient: 'from-green-500 to-emerald-600' },
  { id: 't4', name: 'New Submission Alert', type: 'email', description: 'Email notification template sent when a new form submission is received', usageCount: 120, lastModified: '2026-05-20', gradient: 'from-amber-500 to-orange-600' },
  { id: 't5', name: 'Payment Confirmation', type: 'email', description: 'Payment receipt and confirmation email sent to customers', usageCount: 95, lastModified: '2026-05-25', gradient: 'from-pink-500 to-rose-600' },
  { id: 't6', name: 'Vendor Assignment Flow', type: 'workflow', description: 'Automatic vendor assignment based on form type and availability', usageCount: 48, lastModified: '2026-06-02', gradient: 'from-teal-500 to-cyan-600' },
  { id: 't7', name: 'Company Registration Form', type: 'form', description: 'Complete company incorporation form template for Pvt Ltd companies', usageCount: 22, lastModified: '2026-05-15', gradient: 'from-violet-500 to-purple-600' },
  { id: 't8', name: 'Approval Reminder Email', type: 'email', description: 'Reminder email template for pending approvals', usageCount: 78, lastModified: '2026-06-04', gradient: 'from-red-500 to-pink-600' },
];

const typeConfig = {
  form: { icon: FileText, label: 'Form Template', color: 'info' },
  workflow: { icon: Workflow, label: 'Workflow Template', color: 'success' },
  email: { icon: Mail, label: 'Email Template', color: 'warning' },
};

export default function Templates() {
  const [templates, setTemplates] = useState(mockTemplates);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [activeMenu, setActiveMenu] = useState(null);
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const navigate = useNavigate();

  const filtered = templates.filter((t) => {
    const matchesType = filter === 'all' || t.type === filter;
    const matchesSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) || t.description.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  const useTemplate = (template) => {
    setActiveMenu(null);
    navigate('/forms');
    alert('Template "' + template.name + '" applied! Redirecting to Forms.');
  };

  const cloneTemplate = (template) => {
    const clone = {
      ...template,
      id: `t${Date.now()}`,
      name: `${template.name} (Copy)`,
      usageCount: 0,
      lastModified: new Date().toISOString().split('T')[0],
    };
    setTemplates((prev) => [...prev, clone]);
    setActiveMenu(null);
  };

  const deleteTemplate = (id) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
    setActiveMenu(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Templates</h1>
          <p className="mt-1 text-sm text-gray-500">Reusable templates for forms, workflows, and emails</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => alert('Create template wizard coming soon!')}>
          Create Template
        </Button>
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'all', label: 'All' },
            { key: 'form', label: 'Form Templates' },
            { key: 'workflow', label: 'Workflow Templates' },
            { key: 'email', label: 'Email Templates' },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                filter === f.key
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <SearchInput value={search} onChange={setSearch} placeholder="Search templates..." className="w-full sm:w-72" />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((template) => {
          const config = typeConfig[template.type];
          const TypeIcon = config.icon;
          return (
            <Card key={template.id} variant="elevated" className="overflow-hidden transition-transform duration-200 hover:scale-[1.02]">
              <div className={cn('h-32 bg-gradient-to-br', template.gradient, 'relative flex items-center justify-center')}>
                <TypeIcon className="h-12 w-12 text-white/80" />
                <div className="absolute inset-0 bg-black/10" />
              </div>
              <CardBody className="p-5">
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-gray-900">{template.name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-gray-500">{template.description}</p>
                  </div>
                  <div className="relative">
                    <button
                      onClick={() => setActiveMenu(activeMenu === template.id ? null : template.id)}
                      className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                    {activeMenu === template.id && (
                      <div className="absolute right-0 top-full z-10 mt-1 w-40 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                        <button
                          onClick={() => {
                            setPreviewTemplate(template);
                            setActiveMenu(null);
                          }}
                          className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        >
                          <Eye className="h-4 w-4" /> Preview
                        </button>
                        <button
                          onClick={() => {
                            setActiveMenu(null);
                            alert('Edit template: ' + template.name);
                          }}
                          className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        >
                          <Edit2 className="h-4 w-4" /> Edit
                        </button>
                        <button
                          onClick={() => cloneTemplate(template)}
                          className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        >
                          <Copy className="h-4 w-4" /> Clone
                        </button>
                        <button
                          onClick={() => deleteTemplate(template.id)}
                          className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={config.color}>{config.label}</Badge>
                  <span className="text-xs text-gray-400">Used {template.usageCount} times</span>
                </div>
                <p className="mt-2 text-xs text-gray-400">Modified {template.lastModified}</p>
                <div className="mt-4">
                  <Button variant="outline" size="sm" className="w-full" onClick={() => useTemplate(template)}>
                    Use Template
                  </Button>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="py-16 text-center">
          <FileText className="mx-auto mb-4 h-12 w-12 text-gray-300" />
          <p className="text-gray-500">No templates found</p>
        </div>
      )}

      <Modal open={!!previewTemplate} onClose={() => setPreviewTemplate(null)} title="Template Preview" className="max-w-xl">
        <ModalBody>
          {previewTemplate && (
            <div className="space-y-4">
              <div className={cn('h-40 rounded-lg bg-gradient-to-br', previewTemplate.gradient, 'flex items-center justify-center')}>
                {React.createElement(typeConfig[previewTemplate.type].icon, { className: 'h-16 w-16 text-white/80' })}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{previewTemplate.name}</h3>
                <p className="text-sm text-gray-500">{previewTemplate.description}</p>
              </div>
              <div className="flex items-center gap-4">
                <Badge variant={typeConfig[previewTemplate.type].color}>{typeConfig[previewTemplate.type].label}</Badge>
                <span className="text-sm text-gray-500">Used {previewTemplate.usageCount} times</span>
                <span className="text-sm text-gray-500">Last modified: {previewTemplate.lastModified}</span>
              </div>
            </div>
          )}
        </ModalBody>
      </Modal>
    </div>
  );
}

