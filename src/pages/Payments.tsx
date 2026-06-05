import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Download,
  Filter,
  CreditCard,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  XCircle,
  Clock,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  MoreVertical,
  Receipt,
  RefreshCw,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { cn } from '../lib/utils';
import { transactions, revenueData } from '../data/mock-data';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card, { CardBody } from '../components/ui/Card';
import Modal, { ModalBody, ModalFooter } from '../components/ui/Modal';
import Select from '../components/ui/Select';
import Input from '../components/ui/Input';

/* ─── Helpers ──────────────────────────────────────────────────────── */

const formatINR = (value: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(value);

const statusBadge: Record<string, { variant: 'success' | 'warning' | 'danger' | 'purple'; label: string }> = {
  completed: { variant: 'success', label: 'Success' },
  pending: { variant: 'warning', label: 'Pending' },
  failed: { variant: 'danger', label: 'Failed' },
  refunded: { variant: 'purple', label: 'Refunded' },
};

const methodBadge: Record<string, { bg: string; text: string }> = {
  UPI: { bg: 'bg-violet-100', text: 'text-violet-700' },
  'Credit Card': { bg: 'bg-blue-100', text: 'text-blue-700' },
  'Net Banking': { bg: 'bg-amber-100', text: 'text-amber-700' },
  'Debit Card': { bg: 'bg-teal-100', text: 'text-teal-700' },
  Wallet: { bg: 'bg-pink-100', text: 'text-pink-700' },
};

/* ─── Metrics Data ─────────────────────────────────────────────────── */

const metrics = [
  {
    label: 'Total Revenue',
    value: '₹4,85,200',
    change: 18,
    positive: true,
    icon: DollarSign,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
  },
  {
    label: 'Monthly Revenue',
    value: '₹48,520',
    change: 12,
    positive: true,
    icon: TrendingUp,
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
  },
  {
    label: 'Successful Payments',
    value: '1,284',
    change: 8,
    positive: true,
    icon: CheckCircle2,
    iconBg: 'bg-green-50',
    iconColor: 'text-green-600',
  },
  {
    label: 'Failed Payments',
    value: '23',
    change: 15,
    positive: true,
    icon: XCircle,
    iconBg: 'bg-red-50',
    iconColor: 'text-red-600',
  },
  {
    label: 'Pending Payments',
    value: '67',
    change: 5,
    positive: false,
    icon: Clock,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
  },
];

/* ─── Refund Requests Mock ─────────────────────────────────────────── */

type RefundStatus = 'pending' | 'approved' | 'rejected';

interface RefundRequest {
  id: string;
  orderId: string;
  customer: string;
  amount: number;
  reason: string;
  date: string;
  status: RefundStatus;
}

const refundRequests: RefundRequest[] = [
  {
    id: 'REF-001',
    orderId: 'ORD-2026-1165',
    customer: 'Rohit Agarwal',
    amount: 750,
    reason: 'Service not delivered as per agreement',
    date: '2026-06-05',
    status: 'pending',
  },
  {
    id: 'REF-002',
    orderId: 'ORD-2026-1150',
    customer: 'Kavita Desai',
    amount: 1200,
    reason: 'Incorrect amount charged',
    date: '2026-06-04',
    status: 'pending',
  },
  {
    id: 'REF-003',
    orderId: 'ORD-2026-1138',
    customer: 'Manish Tiwari',
    amount: 2500,
    reason: 'Form rejected, requesting full refund',
    date: '2026-06-03',
    status: 'approved',
  },
];

/* ─── Custom Tooltip ───────────────────────────────────────────────── */

const ChartTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg">
      <p className="mb-1 text-xs font-semibold text-gray-500">{label}</p>
      <p className="text-sm font-semibold text-gray-900">{formatINR(payload[0].value)}</p>
    </div>
  );
};

/* ─── Main Component ───────────────────────────────────────────────── */

const Payments: React.FC = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [dateRange, setDateRange] = useState('all');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [refundPanelOpen, setRefundPanelOpen] = useState(false);
  const [refunds, setRefunds] = useState<RefundRequest[]>(refundRequests);
  const [selectedTransaction, setSelectedTransaction] = useState<string | null>(null);

  const filteredTransactions = transactions.filter((t) => {
    const matchesSearch =
      search === '' ||
      t.orderId.toLowerCase().includes(search.toLowerCase()) ||
      t.customer.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    const matchesMethod = methodFilter === 'all' || t.paymentMethod === methodFilter;
    return matchesSearch && matchesStatus && matchesMethod;
  });

  const handleApproveRefund = (id: string) => {
    setRefunds((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'approved' as const } : r))
    );
  };

  const handleRejectRefund = (id: string) => {
    setRefunds((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'rejected' as const } : r))
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* ── Page Header ──────────────────────────────────────────── */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Payments</h1>
          <p className="mt-1 text-sm text-gray-500">
            Track and manage all payment transactions
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" icon={<RefreshCw className="h-4 w-4" />} onClick={() => window.location.reload()}>
            Refresh
          </Button>
        </div>
      </div>

      {/* ── Metrics Cards ────────────────────────────────────────── */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.label} variant="elevated" className="transition-transform duration-200 hover:scale-[1.02]">
              <CardBody className="p-5">
                <div className="flex items-start justify-between">
                  <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg', m.iconBg, m.iconColor)}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div
                    className={cn(
                      'flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold',
                      m.positive ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'
                    )}
                  >
                    {m.positive ? (
                      <ArrowUpRight className="h-3 w-3" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3" />
                    )}
                    {m.change}%
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-xs font-medium text-gray-500">{m.label}</p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">{m.value}</p>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>

      {/* ── Revenue Chart ────────────────────────────────────────── */}
      <Card variant="elevated" className="mb-8">
        <CardBody className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-gray-900">Revenue Overview</h3>
              <p className="text-xs text-gray-500">Monthly revenue trend for the current year</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs text-gray-500">
                <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                Revenue
              </span>
              <span className="flex items-center gap-1.5 text-xs text-gray-500">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                Expenses
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#d1d5db" />
              <YAxis
                tick={{ fontSize: 12 }}
                stroke="#d1d5db"
                tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip content={<ChartTooltip />} />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#4F46E5"
                strokeWidth={2.5}
                fill="url(#revenueGradient)"
                dot={{ r: 3, fill: '#4F46E5' }}
                activeDot={{ r: 5 }}
              />
              <Area
                type="monotone"
                dataKey="expenses"
                stroke="#3B82F6"
                strokeWidth={2}
                fill="url(#expenseGradient)"
                dot={{ r: 2, fill: '#3B82F6' }}
                activeDot={{ r: 4 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardBody>
      </Card>

      {/* ── Action Bar ───────────────────────────────────────────── */}
      <Card variant="elevated" className="mb-6">
        <CardBody className="p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by Order ID or customer..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <Select
                options={[
                  { value: 'all', label: 'All Status' },
                  { value: 'completed', label: 'Success' },
                  { value: 'pending', label: 'Pending' },
                  { value: 'failed', label: 'Failed' },
                  { value: 'refunded', label: 'Refunded' },
                ]}
                value={statusFilter}
                onChange={setStatusFilter}
                className="w-full sm:w-40"
              />
              <Select
                options={[
                  { value: 'all', label: 'All Methods' },
                  { value: 'UPI', label: 'UPI' },
                  { value: 'Credit Card', label: 'Credit Card' },
                  { value: 'Net Banking', label: 'Net Banking' },
                  { value: 'Debit Card', label: 'Debit Card' },
                  { value: 'Wallet', label: 'Wallet' },
                ]}
                value={methodFilter}
                onChange={setMethodFilter}
                className="w-full sm:w-44"
              />
              <Select
                options={[
                  { value: 'all', label: 'All Time' },
                  { value: '7d', label: 'Last 7 days' },
                  { value: '30d', label: 'Last 30 days' },
                  { value: '90d', label: 'Last 90 days' },
                ]}
                value={dateRange}
                onChange={setDateRange}
                className="w-full sm:w-40"
              />
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" icon={<Download className="h-4 w-4" />} onClick={() => alert('Payment report exported!')}>
                Export Report
              </Button>
              <Button
                variant="outline"
                size="sm"
                icon={<Receipt className="h-4 w-4" />}
                onClick={() => setRefundPanelOpen(true)}
              >
                Refund Management
              </Button>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* ── Transaction Table ────────────────────────────────────── */}
      <Card variant="elevated" className="mb-8 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/50">
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Order ID
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Customer
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Form / Service
                </th>
                <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Amount
                </th>
                <th className="px-6 py-3.5 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Status
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Date
                </th>
                <th className="px-6 py-3.5 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Method
                </th>
                <th className="px-6 py-3.5 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredTransactions.map((txn) => {
                const badge = statusBadge[txn.status];
                const method = methodBadge[txn.paymentMethod] || { bg: 'bg-gray-100', text: 'text-gray-700' };
                const isExpanded = expandedRow === txn.id;

                return (
                  <React.Fragment key={txn.id}>
                    <tr
                      className={cn(
                        'transition-colors hover:bg-gray-50/80',
                        isExpanded && 'bg-gray-50'
                      )}
                    >
                      <td className="px-6 py-4">
                        <span className="font-mono text-sm font-medium text-indigo-600">
                          {txn.orderId}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
                            {txn.customer
                              .split(' ')
                              .map((n) => n[0])
                              .join('')}
                          </div>
                          <span className="text-sm font-medium text-gray-900">{txn.customer}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{txn.form}</td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-sm font-semibold text-gray-900">
                          {formatINR(txn.amount)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant={badge.variant} dot>
                          {badge.label}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{txn.date}</td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                            method.bg,
                            method.text
                          )}
                        >
                          {txn.paymentMethod}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() =>
                              setExpandedRow(isExpanded ? null : txn.id)
                            }
                            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                            title="View Details"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr>
                        <td colSpan={8} className="border-b border-gray-100 bg-gray-50/50 px-6 py-4">
                          <div className="grid grid-cols-2 gap-4 rounded-lg border border-gray-200 bg-white p-4 sm:grid-cols-4">
                            <div>
                              <p className="text-xs font-medium text-gray-500">Transaction ID</p>
                              <p className="mt-1 font-mono text-sm font-semibold text-gray-900">{txn.id}</p>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-gray-500">Payment Method</p>
                              <p className="mt-1 text-sm font-semibold text-gray-900">{txn.paymentMethod}</p>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-gray-500">Service Amount</p>
                              <p className="mt-1 text-sm font-semibold text-gray-900">{formatINR(txn.amount)}</p>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-gray-500">Status</p>
                              <div className="mt-1">
                                <Badge variant={badge.variant} dot>
                                  {badge.label}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Search className="h-8 w-8 text-gray-300" />
                      <p className="text-sm text-gray-500">No transactions match your filters</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50/50 px-6 py-3">
          <p className="text-xs text-gray-500">
            Showing {filteredTransactions.length} of {transactions.length} transactions
          </p>
          <div className="flex items-center gap-2">
            <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} className="rounded border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50">
              Previous
            </button>
            <button className="rounded border border-indigo-500 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600">
              1
            </button>
            <button onClick={() => setCurrentPage(p => p + 1)} className="rounded border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50">
              Next
            </button>
          </div>
        </div>
      </Card>

      {/* ── Refund Management Modal ──────────────────────────────── */}
      <Modal
        open={refundPanelOpen}
        onClose={() => setRefundPanelOpen(false)}
        title="Refund Management"
        className="max-w-2xl"
      >
        <ModalBody>
          <div className="space-y-4">
            {refunds.length === 0 && (
              <p className="py-8 text-center text-sm text-gray-500">
                No refund requests at this time.
              </p>
            )}
            {refunds.map((refund) => (
              <div
                key={refund.id}
                className={cn(
                  'rounded-lg border p-4 transition-colors',
                  refund.status === 'pending' && 'border-amber-200 bg-amber-50/30',
                  refund.status === 'approved' && 'border-green-200 bg-green-50/30',
                  refund.status === 'rejected' && 'border-red-200 bg-red-50/30'
                )}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-gray-900">
                        {refund.id}
                      </span>
                      <Badge
                        variant={
                          refund.status === 'approved'
                            ? 'success'
                            : refund.status === 'rejected'
                              ? 'danger'
                              : 'warning'
                        }
                        dot
                      >
                        {refund.status}
                      </Badge>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-gray-500">Customer</p>
                        <p className="font-medium text-gray-900">{refund.customer}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Order ID</p>
                        <p className="font-mono font-medium text-gray-900">{refund.orderId}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Refund Amount</p>
                        <p className="font-semibold text-gray-900">{formatINR(refund.amount)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Date</p>
                        <p className="text-gray-900">{refund.date}</p>
                      </div>
                    </div>
                    <div className="mt-3">
                      <p className="text-xs text-gray-500">Reason</p>
                      <p className="mt-0.5 text-sm text-gray-700">{refund.reason}</p>
                    </div>
                  </div>
                  {refund.status === 'pending' && (
                    <div className="ml-4 flex flex-col gap-2">
                      <button
                        onClick={() => handleApproveRefund(refund.id)}
                        className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-green-700"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleRejectRefund(refund.id)}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setRefundPanelOpen(false)}>
            Close
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};

export default Payments;
