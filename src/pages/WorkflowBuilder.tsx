import { useState, useCallback } from 'react';
import {
  Plus,
  Trash2,
  GripVertical,
  Settings,
  Clock,
  AlertTriangle,
  ChevronDown,
  Play,
  Pause,
  Copy,
  Save,
  Eye,
  ArrowDown,
  Zap,
  Shield,
  UserCheck,
  FileCheck,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { workflowNodes as initialWorkflowNodes } from '../data/mock-data';
import { Button, Card, Badge, Modal, ModalBody, ModalFooter } from '../components/ui';

type StepType = 'submission' | 'review' | 'approval' | 'escalation' | 'completion';
type AssigneeType = 'vendor' | 'manager' | 'admin';

interface NodeSettings {
  autoEscalateHours: number;
  escalateTo: AssigneeType;
  maxRetries: number;
  documentUploadRequired: boolean;
  commentRequired: boolean;
  signatureRequired: boolean;
}

interface BuilderNode {
  id: string;
  type: StepType;
  name: string;
  assignee: AssigneeType;
  duration: number;
  status: 'active' | 'inactive';
  settings: NodeSettings;
}

interface WorkflowTemplate {
  id: string;
  name: string;
  stepCount: number;
  status: 'active' | 'draft' | 'archived';
}

const STEP_TYPE_CONFIG: Record<
  StepType,
  {
    icon: React.ElementType;
    label: string;
    border: string;
    bg: string;
    iconBg: string;
    iconColor: string;
  }
> = {
  submission: {
    icon: FileCheck,
    label: 'Customer Submission',
    border: 'border-l-blue-500',
    bg: 'bg-blue-50 dark:bg-blue-900/10',
    iconBg: 'bg-blue-100 dark:bg-blue-900/30',
    iconColor: 'text-blue-600 dark:text-blue-400',
  },
  review: {
    icon: Eye,
    label: 'Review Step',
    border: 'border-l-indigo-500',
    bg: 'bg-indigo-50 dark:bg-indigo-900/10',
    iconBg: 'bg-indigo-100 dark:bg-indigo-900/30',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
  },
  approval: {
    icon: CheckCircle2,
    label: 'Approval Step',
    border: 'border-l-green-500',
    bg: 'bg-green-50 dark:bg-green-900/10',
    iconBg: 'bg-green-100 dark:bg-green-900/30',
    iconColor: 'text-green-600 dark:text-green-400',
  },
  escalation: {
    icon: AlertTriangle,
    label: 'Escalation',
    border: 'border-l-amber-500',
    bg: 'bg-amber-50 dark:bg-amber-900/10',
    iconBg: 'bg-amber-100 dark:bg-amber-900/30',
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  completion: {
    icon: Zap,
    label: 'Completion',
    border: 'border-l-purple-500',
    bg: 'bg-purple-50 dark:bg-purple-900/10',
    iconBg: 'bg-purple-100 dark:bg-purple-900/30',
    iconColor: 'text-purple-600 dark:text-purple-400',
  },
};

const ASSIGNEE_LABELS: Record<AssigneeType, string> = {
  vendor: 'Vendor',
  manager: 'Manager',
  admin: 'Admin',
};

function mapInitialNodes(raw: typeof initialWorkflowNodes): BuilderNode[] {
  return raw.map((n, i) => {
    const typeMap: StepType[] = ['submission', 'review', 'approval', 'review', 'completion'];
    return {
      id: n.id,
      type: typeMap[i] ?? 'review',
      name: n.label,
      assignee: i === 0 ? 'admin' : i === raw.length - 1 ? 'admin' : 'vendor',
      duration: 24,
      status: 'active',
      settings: {
        autoEscalateHours: 48,
        escalateTo: 'manager',
        maxRetries: 3,
        documentUploadRequired: false,
        commentRequired: false,
        signatureRequired: false,
      },
    };
  });
}

const initialTemplates: WorkflowTemplate[] = [
  { id: 'tpl-1', name: 'GST Registration Flow', stepCount: 5, status: 'active' },
  { id: 'tpl-2', name: 'PAN Card Processing', stepCount: 4, status: 'active' },
  { id: 'tpl-3', name: 'Company Registration', stepCount: 6, status: 'draft' },
  { id: 'tpl-4', name: 'FSSAI License', stepCount: 3, status: 'archived' },
];

const STEP_TYPE_OPTIONS: { value: StepType; label: string }[] = [
  { value: 'submission', label: 'Customer Submission' },
  { value: 'review', label: 'Review Step' },
  { value: 'approval', label: 'Approval Step' },
  { value: 'escalation', label: 'Escalation' },
  { value: 'completion', label: 'Completion' },
];

const ASSIGNEE_OPTIONS: { value: AssigneeType; label: string }[] = [
  { value: 'vendor', label: 'Vendor' },
  { value: 'manager', label: 'Manager' },
  { value: 'admin', label: 'Admin' },
];

let nextId = 100;

export default function WorkflowBuilder() {
  const [nodes, setNodes] = useState<BuilderNode[]>(mapInitialNodes(initialWorkflowNodes));
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [templates] = useState<WorkflowTemplate[]>(initialTemplates);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [workflowActive, setWorkflowActive] = useState(true);
  const [mobileModalOpen, setMobileModalOpen] = useState(false);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;

  const handleSelectNode = useCallback(
    (id: string) => {
      setSelectedNodeId(id);
      setPanelOpen(true);
      setMobileModalOpen(true);
    },
    []
  );

  const handleDeselect = useCallback(() => {
    setSelectedNodeId(null);
    setPanelOpen(false);
    setMobileModalOpen(false);
  }, []);

  const updateNode = useCallback(
    (id: string, updates: Partial<BuilderNode>) => {
      setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, ...updates } : n)));
    },
    []
  );

  const updateNodeSettings = useCallback(
    (id: string, settingsUpdates: Partial<NodeSettings>) => {
      setNodes((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, settings: { ...n.settings, ...settingsUpdates } } : n
        )
      );
    },
    []
  );

  const addNode = useCallback((afterIndex: number) => {
    const newNode: BuilderNode = {
      id: `node-${nextId++}`,
      type: 'review',
      name: 'New Step',
      assignee: 'vendor',
      duration: 24,
      status: 'active',
      settings: {
        autoEscalateHours: 48,
        escalateTo: 'manager',
        maxRetries: 3,
        documentUploadRequired: false,
        commentRequired: false,
        signatureRequired: false,
      },
    };
    setNodes((prev) => {
      const copy = [...prev];
      copy.splice(afterIndex + 1, 0, newNode);
      return copy;
    });
    setSelectedNodeId(newNode.id);
    setPanelOpen(true);
    setMobileModalOpen(true);
  }, []);

  const removeNode = useCallback(
    (id: string) => {
      setNodes((prev) => prev.filter((n) => n.id !== id));
      if (selectedNodeId === id) handleDeselect();
    },
    [selectedNodeId, handleDeselect]
  );

  const duplicateNode = useCallback(
    (id: string) => {
      setNodes((prev) => {
        const idx = prev.findIndex((n) => n.id === id);
        if (idx === -1) return prev;
        const clone: BuilderNode = {
          ...prev[idx],
          id: `node-${nextId++}`,
          name: prev[idx].name + ' (copy)',
        };
        const copy = [...prev];
        copy.splice(idx + 1, 0, clone);
        return copy;
      });
    },
    []
  );

  const moveNode = useCallback((id: string, direction: 'up' | 'down') => {
    setNodes((prev) => {
      const idx = prev.findIndex((n) => n.id === id);
      if (idx === -1) return prev;
      const target = direction === 'up' ? idx - 1 : idx + 1;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  }, []);

  // ---- Render helpers ----

  const renderNodeCard = (node: BuilderNode, index: number, isMobile = false) => {
    const config = STEP_TYPE_CONFIG[node.type];
    const Icon = config.icon;
    const isSelected = node.id === selectedNodeId;

    return (
      <div key={node.id} className="group relative">
        {/* Connection line */}
        {index > 0 && (
          <div className="absolute left-7 -top-4 flex justify-center md:left-8" style={{ height: '16px' }}>
            <div className="w-0.5 h-4 bg-gray-300 dark:bg-gray-600" />
          </div>
        )}

        <div
          className={cn(
            'relative flex items-stretch rounded-xl border-l-4 bg-white transition-all duration-200 dark:bg-gray-800',
            config.border,
            isSelected
              ? 'ring-2 ring-blue-500 shadow-lg'
              : 'shadow-sm hover:shadow-md',
            node.status === 'inactive' && 'opacity-60'
          )}
        >
          {/* Drag handle */}
          <div className="hidden md:flex items-center cursor-grab px-2 text-gray-300 hover:text-gray-500 dark:text-gray-600 dark:hover:text-gray-400">
            <GripVertical className="h-5 w-5" />
          </div>

          {/* Icon */}
          <div
            className={cn(
              'flex items-center justify-center w-10 m-2 rounded-lg shrink-0',
              config.iconBg
            )}
          >
            <Icon className={cn('h-5 w-5', config.iconColor)} />
          </div>

          {/* Content */}
          <button
            type="button"
            onClick={() => handleSelectNode(node.id)}
            className="flex-1 text-left px-3 py-3 min-w-0"
          >
            <div className="flex items-center gap-2 flex-wrap">
              <input
                value={node.name}
                onChange={(e) => updateNode(node.id, { name: e.target.value })}
                onClick={(e) => e.stopPropagation()}
                className="text-sm font-semibold text-gray-900 bg-transparent border-none outline-none focus:ring-0 p-0 dark:text-gray-100 min-w-0"
              />
              <Badge variant={node.status === 'active' ? 'success' : 'neutral'} dot>
                {node.status}
              </Badge>
            </div>
            <div className="mt-1 flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1">
                <UserCheck className="h-3 w-3" />
                {ASSIGNEE_LABELS[node.assignee]}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {node.duration}h
              </span>
              {node.settings.autoEscalateHours > 0 && (
                <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="h-3 w-3" />
                  Escalate: {node.settings.autoEscalateHours}h
                </span>
              )}
            </div>
          </button>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => moveNode(node.id, 'up')}
              className="p-1 rounded text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:hover:text-gray-200 dark:hover:bg-gray-700"
              title="Move up"
            >
              <ArrowRight className="h-4 w-4 rotate-[-90deg]" />
            </button>
            <button
              onClick={() => moveNode(node.id, 'down')}
              className="p-1 rounded text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:hover:text-gray-200 dark:hover:bg-gray-700"
              title="Move down"
            >
              <ArrowRight className="h-4 w-4 rotate-90" />
            </button>
            <button
              onClick={() => duplicateNode(node.id)}
              className="p-1 rounded text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:hover:text-gray-200 dark:hover:bg-gray-700"
              title="Duplicate"
            >
              <Copy className="h-4 w-4" />
            </button>
            <button
              onClick={() => {
                updateNode(node.id, {
                  status: node.status === 'active' ? 'inactive' : 'active',
                });
              }}
              className="p-1 rounded text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:hover:text-gray-200 dark:hover:bg-gray-700"
              title={node.status === 'active' ? 'Deactivate' : 'Activate'}
            >
              {node.status === 'active' ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
            </button>
            {nodes.length > 1 && (
              <button
                onClick={() => removeNode(node.id)}
                className="p-1 rounded text-red-400 hover:text-red-700 hover:bg-red-50 dark:hover:text-red-300 dark:hover:bg-red-900/20"
                title="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Mobile actions */}
          <div className="flex md:hidden items-center gap-1 px-2">
            <button
              onClick={() => handleSelectNode(node.id)}
              className="p-1.5 rounded text-gray-400 hover:text-gray-700 hover:bg-gray-100"
            >
              <Settings className="h-4 w-4" />
            </button>
            {nodes.length > 1 && (
              <button
                onClick={() => removeNode(node.id)}
                className="p-1.5 rounded text-red-400 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Add button between nodes */}
        <div className="flex justify-center my-1">
          <button
            onClick={() => addNode(index)}
            className="flex items-center justify-center w-7 h-7 rounded-full border-2 border-dashed border-gray-300 text-gray-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50 dark:border-gray-600 dark:hover:border-blue-500 dark:hover:bg-blue-900/20 transition-colors opacity-0 group-hover:opacity-100"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  };

  const renderConfigurationPanel = () => {
    if (!selectedNode) return null;

    const config = STEP_TYPE_CONFIG[selectedNode.type];

    return (
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className={cn(
                'flex items-center justify-center w-8 h-8 rounded-lg',
                config.iconBg
              )}
            >
              <config.icon className={cn('h-4 w-4', config.iconColor)} />
            </div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              Step Configuration
            </h3>
          </div>
          <button
            onClick={handleDeselect}
            className="p-1 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:text-gray-300 dark:hover:bg-gray-700"
          >
            <XCircle className="h-4 w-4" />
          </button>
        </div>

        {/* Step Name */}
        <div>
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
            Step Name
          </label>
          <input
            value={selectedNode.name}
            onChange={(e) => updateNode(selectedNode.id, { name: e.target.value })}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>

        {/* Step Type */}
        <div>
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
            Step Type
          </label>
          <select
            value={selectedNode.type}
            onChange={(e) => updateNode(selectedNode.id, { type: e.target.value as StepType })}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          >
            {STEP_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Assignee */}
        <div>
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
            Assignee Type
          </label>
          <select
            value={selectedNode.assignee}
            onChange={(e) =>
              updateNode(selectedNode.id, { assignee: e.target.value as AssigneeType })
            }
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          >
            {ASSIGNEE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Review Duration */}
        <div>
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
            Review Duration (hours)
          </label>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-400 shrink-0" />
            <input
              type="number"
              min={1}
              value={selectedNode.duration}
              onChange={(e) =>
                updateNode(selectedNode.id, { duration: Math.max(1, parseInt(e.target.value) || 1) })
              }
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
            />
          </div>
        </div>

        {/* Escalation Rules */}
        <div>
          <h4 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
            Escalation Rules
          </h4>
          <div className="space-y-3 pl-4 border-l-2 border-amber-200 dark:border-amber-800">
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                Auto-escalate after (hours)
              </label>
              <input
                type="number"
                min={0}
                value={selectedNode.settings.autoEscalateHours}
                onChange={(e) =>
                  updateNodeSettings(selectedNode.id, {
                    autoEscalateHours: Math.max(0, parseInt(e.target.value) || 0),
                  })
                }
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                Escalate to
              </label>
              <select
                value={selectedNode.settings.escalateTo}
                onChange={(e) =>
                  updateNodeSettings(selectedNode.id, {
                    escalateTo: e.target.value as AssigneeType,
                  })
                }
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              >
                {ASSIGNEE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                Max retries
              </label>
              <input
                type="number"
                min={0}
                max={10}
                value={selectedNode.settings.maxRetries}
                onChange={(e) =>
                  updateNodeSettings(selectedNode.id, {
                    maxRetries: Math.max(0, Math.min(10, parseInt(e.target.value) || 0)),
                  })
                }
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
              />
            </div>
          </div>
        </div>

        {/* Required Actions */}
        <div>
          <h4 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5 text-blue-500" />
            Required Actions
          </h4>
          <div className="space-y-3 pl-4 border-l-2 border-blue-200 dark:border-blue-800">
            {[
              {
                key: 'documentUploadRequired' as const,
                label: 'Document upload required',
                desc: 'Must upload supporting files',
              },
              {
                key: 'commentRequired' as const,
                label: 'Comment required',
                desc: 'Must leave a comment before proceeding',
              },
              {
                key: 'signatureRequired' as const,
                label: 'Signature required',
                desc: 'Digital signature needed',
              },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {item.label}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">{item.desc}</p>
                </div>
                <button
                  onClick={() =>
                    updateNodeSettings(selectedNode.id, {
                      [item.key]: !selectedNode.settings[item.key],
                    })
                  }
                  className={cn(
                    'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/20',
                    selectedNode.settings[item.key]
                      ? 'bg-blue-600 dark:bg-blue-500'
                      : 'bg-gray-300 dark:bg-gray-600'
                  )}
                >
                  <span
                    className="pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform mt-1"
                    style={{
                      transform: selectedNode.settings[item.key]
                        ? 'translateX(20px)'
                        : 'translateX(2px)',
                    }}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const activeStepCount = nodes.filter((n) => n.status === 'active').length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              Workflow Builder
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Design and manage approval workflows for your service forms
            </p>
          </div>
          <Button
            variant="primary"
            size="md"
            icon={<Plus className="h-4 w-4" />}
            onClick={() => {
              addNode(nodes.length - 1);
            }}
          >
            Create Workflow
          </Button>
        </div>

        {/* Action Bar */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <Button variant="primary" size="sm" icon={<Save className="h-4 w-4" />} onClick={() => alert('Workflow saved successfully!')}>
            Save Workflow
          </Button>
          <Button variant="outline" size="sm" icon={<Save className="h-4 w-4" />} onClick={() => alert('Workflow saved as template!')}>
            Save as Template
          </Button>
          <Button variant="outline" size="sm" icon={<Copy className="h-4 w-4" />} onClick={() => alert('Workflow cloned!')}>
            Clone Workflow
          </Button>
          <Button variant="outline" size="sm" icon={<Eye className="h-4 w-4" />} onClick={() => alert('Workflow preview opened in new tab!')}>
            Preview
          </Button>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {activeStepCount} of {nodes.length} steps active
            </span>
            <button
              onClick={() => setWorkflowActive(!workflowActive)}
              className={cn(
                'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/20',
                workflowActive
                  ? 'bg-green-600 dark:bg-green-500'
                  : 'bg-gray-300 dark:bg-gray-600'
              )}
            >
              <span
                className="pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform mt-1"
                style={{
                  transform: workflowActive ? 'translateX(20px)' : 'translateX(2px)',
                }}
              />
            </button>
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
              {workflowActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Sidebar - Templates */}
          <div className="hidden lg:block shrink-0">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 hover:text-gray-900 dark:hover:text-gray-100"
            >
              <ChevronDown
                className={cn(
                  'h-4 w-4 transition-transform',
                  !sidebarOpen && '-rotate-90'
                )}
              />
              Workflow Templates
            </button>
            {sidebarOpen && (
              <div className="w-60 space-y-2">
                {templates.map((tpl) => (
                  <button
                    key={tpl.id}
                    className="w-full text-left p-3 rounded-lg border border-gray-200 bg-white hover:border-blue-300 hover:shadow-sm transition-all dark:border-gray-700 dark:bg-gray-800 dark:hover:border-blue-600"
                    onClick={() => {
                      const typeMap: StepType[] = ['submission', 'review', 'approval', 'escalation', 'completion'];
                      const templateNodes: BuilderNode[] = Array.from({ length: tpl.stepCount }, (_, i) => ({
                        id: `tpl-${tpl.id}-${i}`,
                        type: typeMap[i % typeMap.length],
                        name: `${tpl.name} - Step ${i + 1}`,
                        assignee: i === 0 ? 'admin' : i === tpl.stepCount - 1 ? 'admin' : 'vendor',
                        duration: 24,
                        status: 'active',
                        settings: {
                          autoEscalateHours: 48,
                          escalateTo: 'manager',
                          maxRetries: 3,
                          documentUploadRequired: false,
                          commentRequired: false,
                          signatureRequired: false,
                        },
                      }));
                      setNodes(templateNodes);
                      alert('Template loaded: ' + tpl.name);
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                        {tpl.name}
                      </span>
                      <Badge
                        variant={
                          tpl.status === 'active'
                            ? 'success'
                            : tpl.status === 'draft'
                            ? 'warning'
                            : 'neutral'
                        }
                        dot
                      >
                        {tpl.status}
                      </Badge>
                    </div>
                    <span className="text-xs text-gray-400 dark:text-gray-500 mt-1 block">
                      {tpl.stepCount} steps
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Main Canvas */}
          <div className="flex-1 min-w-0">
            {nodes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
                  <WorkflowIcon className="h-10 w-10 text-gray-300 dark:text-gray-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">
                  No workflow steps
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 max-w-sm">
                  Create your first workflow by adding steps. Each step represents a stage in your
                  approval process.
                </p>
                <Button
                  variant="primary"
                  size="md"
                  icon={<Plus className="h-4 w-4" />}
                  onClick={() => addNode(-1)}
                >
                  Add First Step
                </Button>
              </div>
            ) : (
              <div className="space-y-0">
                {/* Start marker */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30">
                    <Play className="h-4 w-4 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      Workflow Start
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      Process begins here
                    </p>
                  </div>
                </div>

                {/* Desktop canvas */}
                <div className="hidden md:block">
                  {nodes.map((node, i) => (
                    <div key={node.id} className="group relative">
                      {i > 0 && (
                        <div className="flex justify-center py-1">
                          <div className="flex flex-col items-center">
                            <div className="w-0.5 h-3 bg-gray-300 dark:bg-gray-600" />
                            <ArrowDown className="h-4 w-4 text-gray-300 dark:text-gray-600" />
                            <div className="w-0.5 h-1 bg-gray-300 dark:bg-gray-600" />
                          </div>
                        </div>
                      )}
                      {renderNodeCard(node, i)}
                    </div>
                  ))}
                </div>

                {/* Mobile list view */}
                <div className="md:hidden space-y-3">
                  {nodes.map((node, i) => renderNodeCard(node, i, true))}
                </div>

                {/* End marker */}
                <div className="flex items-center gap-3 mt-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30">
                    <Zap className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      Workflow End
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      Process completes here
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Configuration Panel - Desktop */}
          {panelOpen && selectedNode && (
            <div className="hidden lg:block shrink-0 w-80">
              <Card variant="elevated">
                <div className="p-5">{renderConfigurationPanel()}</div>
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Configuration Modal */}
      <Modal
        open={mobileModalOpen && !!selectedNode}
        onClose={handleDeselect}
        title="Configure Step"
      >
        <ModalBody>
          {selectedNode && renderConfigurationPanel()}
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" size="sm" onClick={handleDeselect}>
            Done
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}

// Inline SVG icon for empty state
function WorkflowIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="6" height="6" rx="1" />
      <rect x="15" y="3" width="6" height="6" rx="1" />
      <rect x="9" y="15" width="6" height="6" rx="1" />
      <path d="M9 6h6M6 9v6M18 9v6M9 15V9" />
    </svg>
  );
}
