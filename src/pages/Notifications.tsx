import React, { useState } from 'react';
import {
  Bell,
  FileText,
  CreditCard,
  Users,
  GitBranch,
  CheckCircle,
  AlertTriangle,
  Info,
  XCircle,
  Trash2,
  Eye,
  EyeOff,
  Settings,
} from 'lucide-react';
import Card, { CardBody } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Toggle from '../components/ui/Toggle';
import { cn } from '../lib/utils';

type NotificationType = 'submission' | 'payment' | 'vendor' | 'workflow';
type NotificationTab = 'all' | 'unread';

interface Notification {
  id: string;
  type: NotificationType;
  eventType: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

const mockNotifications: Notification[] = [
  { id: 'n1', type: 'submission', eventType: 'info', title: 'New Submission Received', message: 'Rahul Mehta submitted GST Registration form SUB-001', time: '2 min ago', read: false },
  { id: 'n2', type: 'payment', eventType: 'success', title: 'Payment Confirmed', message: '₹2,500 payment received from Rahul Mehta via UPI', time: '5 min ago', read: false },
  { id: 'n3', type: 'vendor', eventType: 'warning', title: 'Vendor Assignment Pending', message: 'PAN Application SUB-002 waiting for vendor assignment', time: '15 min ago', read: false },
  { id: 'n4', type: 'workflow', eventType: 'error', title: 'Workflow Escalation', message: 'GST Amendment SUB-007 escalated - SLA breach', time: '30 min ago', read: false },
  { id: 'n5', type: 'submission', eventType: 'success', title: 'Form Approved', message: 'PAN Application SUB-002 approved by Rajesh Kumar', time: '1 hour ago', read: true },
  { id: 'n6', type: 'payment', eventType: 'error', title: 'Payment Failed', message: '₹500 payment failed for Vikram Singh (Aadhaar Correction)', time: '1.5 hours ago', read: true },
  { id: 'n7', type: 'vendor', eventType: 'info', title: 'Vendor Status Updated', message: 'Karan Malhotra marked as inactive', time: '2 hours ago', read: true },
  { id: 'n8', type: 'workflow', eventType: 'success', title: 'Workflow Completed', message: 'FSSAI License SUB-006 workflow completed successfully', time: '3 hours ago', read: true },
  { id: 'n9', type: 'submission', eventType: 'warning', title: 'New Submission Received', message: 'Deepak Verma submitted GST Amendment SUB-007', time: '4 hours ago', read: true },
  { id: 'n10', type: 'vendor', eventType: 'success', title: 'New Vendor Registration', message: 'Neha Joshi registered as a new vendor', time: '5 hours ago', read: true },
];

const categoryConfig: Record<NotificationType, { icon: React.ElementType; color: string; bg: string }> = {
  submission: { icon: FileText, color: 'text-blue-600', bg: 'bg-blue-100' },
  payment: { icon: CreditCard, color: 'text-green-600', bg: 'bg-green-100' },
  vendor: { icon: Users, color: 'text-purple-600', bg: 'bg-purple-100' },
  workflow: { icon: GitBranch, color: 'text-amber-600', bg: 'bg-amber-100' },
};

const eventTypeConfig: Record<string, { icon: React.ElementType; color: string }> = {
  success: { icon: CheckCircle, color: 'text-green-500' },
  warning: { icon: AlertTriangle, color: 'text-amber-500' },
  error: { icon: XCircle, color: 'text-red-500' },
  info: { icon: Info, color: 'text-blue-500' },
};

const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState(mockNotifications);
  const [activeTab, setActiveTab] = useState<NotificationTab>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | NotificationType>('all');
  const [showPreferences, setShowPreferences] = useState(false);
  const [preferences, setPreferences] = useState({
    submissions: true,
    payments: true,
    vendors: true,
    workflows: true,
  });

  const filtered = notifications.filter((n) => {
    const matchesTab = activeTab === 'all' || !n.read;
    const matchesCategory = categoryFilter === 'all' || n.type === categoryFilter;
    return matchesTab && matchesCategory;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const toggleRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Notification Center</h1>
          <p className="mt-1 text-sm text-gray-500">Stay updated with all system events</p>
        </div>
        <div className="flex items-center gap-3">
          {unreadCount > 0 && (
            <Button variant="secondary" icon={<CheckCircle className="h-4 w-4" />} onClick={markAllRead}>
              Mark All as Read
            </Button>
          )}
          <Button variant="ghost" icon={<Settings className="h-4 w-4" />} onClick={() => setShowPreferences(!showPreferences)}>
            Preferences
          </Button>
        </div>
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          {([
            { key: 'all', label: 'All Notifications' },
            { key: 'unread', label: `Unread (${unreadCount})` },
          ] as const).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                activeTab === tab.key ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {(['all', 'submission', 'payment', 'vendor', 'workflow'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                categoryFilter === cat ? 'bg-indigo-100 text-indigo-700' : 'bg-white text-gray-500 hover:bg-gray-100 border border-gray-200'
              )}
            >
              {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1) + 's'}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        {filtered.map((notification) => {
          const catConfig = categoryConfig[notification.type];
          const evConfig = eventTypeConfig[notification.eventType];
          const CatIcon = catConfig.icon;
          const EvIcon = evConfig.icon;
          return (
            <div
              key={notification.id}
              className={cn(
                'flex items-start gap-4 rounded-xl border bg-white p-4 transition-all duration-200 hover:shadow-md',
                notification.read ? 'border-gray-200' : 'border-indigo-200 bg-indigo-50/30'
              )}
            >
              <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', catConfig.bg)}>
                <CatIcon className={cn('h-5 w-5', catConfig.color)} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-gray-900">{notification.title}</h4>
                      {!notification.read && (
                        <span className="h-2 w-2 rounded-full bg-blue-500" />
                      )}
                    </div>
                    <p className="mt-0.5 text-sm text-gray-600">{notification.message}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      onClick={() => toggleRead(notification.id)}
                      className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                      title={notification.read ? 'Mark as unread' : 'Mark as read'}
                    >
                      {notification.read ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                    <button
                      onClick={() => deleteNotification(notification.id)}
                      className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-gray-400">{notification.time}</span>
                  <Badge variant={notification.eventType === 'success' ? 'success' : notification.eventType === 'error' ? 'danger' : notification.eventType === 'warning' ? 'warning' : 'info'} className="text-[10px]">
                    {notification.type}
                  </Badge>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="py-16 text-center">
          <Bell className="mx-auto mb-4 h-12 w-12 text-gray-300" />
          <p className="text-gray-500">No notifications to display</p>
        </div>
      )}

      {showPreferences && (
        <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Notification Preferences</h2>
          <div className="space-y-4">
            {Object.entries(preferences).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between py-2">
                <div>
                  <p className="text-sm font-medium text-gray-700 capitalize">{key}</p>
                  <p className="text-xs text-gray-500">Receive notifications for {key} events</p>
                </div>
                <Toggle checked={value} onChange={(v) => setPreferences((p) => ({ ...p, [key]: v }))} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;
