import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Download,
  Calendar,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Users,
  DollarSign,
  Clock,
  Filter,
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { cn } from '../lib/utils';
import { submissionTrends, revenueData, workflowDistribution, vendorPerformance } from '../data/mock-data';
import { Button, Card, CardBody, Badge } from '../components/ui';

const COLORS = {
  indigo: '#4F46E5',
  blue: '#3B82F6',
  green: '#10B981',
  amber: '#F59E0B',
  red: '#EF4444',
  purple: '#8B5CF6',
};

const periods = ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly'] as const;
type Period = (typeof periods)[number];

const formatINR = (value: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(value);

/* ─── Summary Card Data ────────────────────────────────────────────── */

const summaryCards = [
  {
    title: 'Total Submissions',
    value: '12,847',
    change: 23,
    changeType: 'up' as const,
    icon: Activity,
    color: 'bg-indigo-50 text-indigo-600',
    sparkColor: COLORS.indigo,
    sparkline: [8200, 9100, 9800, 10500, 11200, 12000, 12847],
  },
  {
    title: 'Avg Approval Time',
    value: '2.4 days',
    change: 8,
    changeType: 'down' as const,
    icon: Clock,
    color: 'bg-blue-50 text-blue-600',
    sparkColor: COLORS.blue,
    sparkline: [3.2, 3.0, 2.9, 2.7, 2.6, 2.5, 2.4],
  },
  {
    title: 'Revenue Growth',
    value: '18.5%',
    change: 3.2,
    changeType: 'up' as const,
    icon: DollarSign,
    color: 'bg-green-50 text-green-600',
    sparkColor: COLORS.green,
    sparkline: [12.0, 13.5, 14.8, 15.5, 16.2, 17.5, 18.5],
  },
  {
    title: 'Vendor Utilization',
    value: '78%',
    change: 5,
    changeType: 'up' as const,
    icon: Users,
    color: 'bg-amber-50 text-amber-600',
    sparkColor: COLORS.amber,
    sparkline: [65, 68, 70, 72, 74, 76, 78],
  },
];

/* ─── Sparkline ────────────────────────────────────────────────────── */

const SparklineChart: React.FC<{ data: number[]; color: string }> = ({ data, color }) => {
  const chartData = data.map((value, i) => ({ idx: i, value }));
  return (
    <ResponsiveContainer width="100%" height={40}>
      <LineChart data={chartData}>
        <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={false} activeDot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
};

/* ─── Custom Tooltip ───────────────────────────────────────────────── */

const CustomTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg">
      <p className="mb-1.5 text-xs font-semibold text-gray-500">{label}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2 text-sm">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-gray-600">{entry.name}:</span>
          <span className="font-semibold text-gray-900">
            {entry.name.toLowerCase().includes('revenue') || entry.name.toLowerCase().includes('expense')
              ? formatINR(entry.value)
              : entry.value.toLocaleString('en-IN')}
          </span>
        </div>
      ))}
    </div>
  );
};

/* ─── Donut Center Label ───────────────────────────────────────────── */

const DonutCenterLabel: React.FC<{ total: number }> = ({ total }) => (
  <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central">
    <tspan x="50%" dy="-0.4em" className="fill-gray-900 text-2xl font-bold">
      {total}
    </tspan>
    <tspan x="50%" dy="1.4em" className="fill-gray-400 text-xs">
      Total
    </tspan>
  </text>
);

/* ─── Bottleneck Data ──────────────────────────────────────────────── */

const bottleneckData = [
  { step: 'Document Verification', hours: 4.2 },
  { step: 'Legal Review', hours: 3.8 },
  { step: 'Manager Approval', hours: 2.5 },
  { step: 'Payment Processing', hours: 1.2 },
  { step: 'Customer Notification', hours: 0.8 },
];

/* ─── Approval/Rejection Stacked Data ──────────────────────────────── */

const approvalRejectionData = submissionTrends.map((s) => ({
  month: s.month,
  approved: s.approvals,
  rejected: s.rejections,
}));

/* ─── Heatmap Data ─────────────────────────────────────────────────── */

const heatmapDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const heatmapHours = ['6 AM', '9 AM', '12 PM', '3 PM', '6 PM', '9 PM'];
const heatmapValues = [
  [12, 45, 78, 62, 35, 18],
  [15, 52, 85, 70, 40, 20],
  [10, 40, 72, 58, 30, 15],
  [18, 55, 90, 75, 45, 22],
  [20, 50, 82, 68, 38, 19],
  [8, 25, 45, 35, 20, 10],
  [5, 18, 32, 25, 14, 7],
];

/* ─── Main Analytics Page ──────────────────────────────────────────── */

const Analytics: React.FC = () => {
  const navigate = useNavigate();
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('Monthly');
  const [dateRange, setDateRange] = useState({ from: '2026-01-01', to: '2026-12-31' });
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  const toggleFilter = (filter: string) => {
    setActiveFilters((prev) =>
      prev.includes(filter) ? prev.filter((f) => f !== filter) : [...prev, filter]
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* ── Page Header ──────────────────────────────────────────────── */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Analytics & Reporting</h1>
          <p className="mt-1 text-sm text-gray-500">
            Comprehensive insights and performance metrics
          </p>
        </div>
        <Button variant="primary" icon={<Download className="h-4 w-4" />} onClick={() => alert('Report exported!')}>
          Export Report
        </Button>
      </div>

      {/* ── Date Range Filter Bar ────────────────────────────────────── */}
      <Card variant="elevated" className="mb-8">
        <CardBody className="p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1">
              {periods.map((period) => (
                <button
                  key={period}
                  onClick={() => setSelectedPeriod(period)}
                  className={cn(
                    'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                    selectedPeriod === period
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  )}
                >
                  {period}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2">
                <Calendar className="h-4 w-4 text-gray-400" />
                <input
                  type="date"
                  value={dateRange.from}
                  onChange={(e) => setDateRange((p) => ({ ...p, from: e.target.value }))}
                  className="border-none bg-transparent text-sm text-gray-700 outline-none"
                />
                <span className="text-gray-400">to</span>
                <input
                  type="date"
                  value={dateRange.to}
                  onChange={(e) => setDateRange((p) => ({ ...p, to: e.target.value }))}
                  className="border-none bg-transparent text-sm text-gray-700 outline-none"
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                icon={<Filter className="h-3.5 w-3.5" />}
                onClick={() => toggleFilter('revenue')}
                className={cn(activeFilters.includes('revenue') && 'bg-indigo-50 text-indigo-600')}
              >
                Revenue
              </Button>
              <Button
                variant="outline"
                size="sm"
                icon={<Filter className="h-3.5 w-3.5" />}
                onClick={() => toggleFilter('submissions')}
                className={cn(activeFilters.includes('submissions') && 'bg-indigo-50 text-indigo-600')}
              >
                Submissions
              </Button>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* ── Analytics Summary Cards ──────────────────────────────────── */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          const isPositive = card.changeType === 'up';
          return (
            <Card key={card.title} variant="elevated" className="transition-transform duration-200 hover:scale-105">
              <CardBody className="p-5">
                <div className="flex items-start justify-between">
                  <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg', card.color)}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div
                    className={cn(
                      'flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold',
                      isPositive ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                    )}
                  >
                    {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                    {card.change}%
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-medium text-gray-500">{card.title}</p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">{card.value}</p>
                </div>
                <div className="mt-3">
                  <SparklineChart data={card.sparkline} color={card.sparkColor} />
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>

      {/* ── Charts Grid (2x2) ───────────────────────────────────────── */}
      <div className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Revenue Analytics */}
        <Card variant="elevated">
          <CardBody className="p-6">
            <div className="mb-1 flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-indigo-500" />
              <h3 className="text-base font-semibold text-gray-900">Revenue Analytics</h3>
            </div>
            <p className="mb-4 text-xs text-gray-500">Monthly revenue vs expenses comparison</p>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="analyticsRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.indigo} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={COLORS.indigo} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="analyticsExpGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.amber} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={COLORS.amber} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#d1d5db" />
                <YAxis tick={{ fontSize: 12 }} stroke="#d1d5db" tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="top" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke={COLORS.indigo}
                  strokeWidth={2.5}
                  fill="url(#analyticsRevGrad)"
                  dot={{ r: 3, fill: COLORS.indigo }}
                  activeDot={{ r: 5 }}
                />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  name="Expenses"
                  stroke={COLORS.amber}
                  strokeWidth={2}
                  fill="url(#analyticsExpGrad)"
                  dot={{ r: 2, fill: COLORS.amber }}
                  activeDot={{ r: 4 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        {/* Submission Analytics */}
        <Card variant="elevated">
          <CardBody className="p-6">
            <div className="mb-1 flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-500" />
              <h3 className="text-base font-semibold text-gray-900">Submission Analytics</h3>
            </div>
            <p className="mb-4 text-xs text-gray-500">Submissions, approvals & rejections over time</p>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={submissionTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#d1d5db" />
                <YAxis tick={{ fontSize: 12 }} stroke="#d1d5db" />
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="top" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Line
                  type="monotone"
                  dataKey="submissions"
                  name="Submissions"
                  stroke={COLORS.blue}
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: COLORS.blue }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="approvals"
                  name="Approvals"
                  stroke={COLORS.green}
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: COLORS.green }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="rejections"
                  name="Rejections"
                  stroke={COLORS.red}
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: COLORS.red }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        {/* Workflow Status Distribution (Donut) */}
        <Card variant="elevated">
          <CardBody className="p-6">
            <div className="mb-1 flex items-center gap-2">
              <PieChartIcon className="h-5 w-5 text-green-500" />
              <h3 className="text-base font-semibold text-gray-900">Workflow Status Distribution</h3>
            </div>
            <p className="mb-4 text-xs text-gray-500">Current status breakdown of all workflows</p>
            <div className="relative">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={workflowDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={105}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {workflowDistribution.map((entry, index) => (
                      <Cell
                        key={index}
                        fill={entry.color}
                        className="transition-opacity duration-200 hover:opacity-80"
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [`${value}%`, name]}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #e5e7eb',
                      fontSize: 12,
                    }}
                  />
                  <DonutCenterLabel total={workflowDistribution.reduce((a, b) => a + b.value, 0)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1">
              {workflowDistribution.map((entry) => (
                <div key={entry.name} className="flex items-center gap-1.5 text-xs text-gray-600">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                  {entry.name} ({entry.value}%)
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        {/* Vendor Performance */}
        <Card variant="elevated">
          <CardBody className="p-6">
            <div className="mb-1 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-purple-500" />
              <h3 className="text-base font-semibold text-gray-900">Vendor Performance</h3>
            </div>
            <p className="mb-4 text-xs text-gray-500">Top vendors ranked by performance score</p>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={vendorPerformance} layout="vertical" barSize={20}>
                <defs>
                  <linearGradient id="vendorBarGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor={COLORS.indigo} stopOpacity={1} />
                    <stop offset="100%" stopColor={COLORS.blue} stopOpacity={1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12 }} stroke="#d1d5db" />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} stroke="#d1d5db" width={110} />
                <Tooltip
                  formatter={(value, name) => [`${value}%`, name]}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="performance" fill="url(#vendorBarGrad)" radius={[0, 6, 6, 0]}>
                  {vendorPerformance.map((entry, index) => (
                    <Cell key={index} fill={index < 3 ? COLORS.indigo : COLORS.blue} fillOpacity={1 - index * 0.1} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      </div>

      {/* ── Additional Insights Section ──────────────────────────────── */}
      <div className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Approval/Rejection Trends (Stacked Bar) */}
        <Card variant="elevated">
          <CardBody className="p-6">
            <div className="mb-1 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-500" />
              <h3 className="text-base font-semibold text-gray-900">Approval / Rejection Trends</h3>
            </div>
            <p className="mb-4 text-xs text-gray-500">Monthly approved vs rejected submissions</p>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={approvalRejectionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#d1d5db" />
                <YAxis tick={{ fontSize: 12 }} stroke="#d1d5db" />
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="top" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="approved" name="Approved" stackId="a" fill={COLORS.green} radius={[0, 0, 0, 0]} />
                <Bar dataKey="rejected" name="Rejected" stackId="a" fill={COLORS.red} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        {/* Bottleneck Analysis (Horizontal Bar) */}
        <Card variant="elevated">
          <CardBody className="p-6">
            <div className="mb-1 flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-500" />
              <h3 className="text-base font-semibold text-gray-900">Bottleneck Analysis</h3>
            </div>
            <p className="mb-4 text-xs text-gray-500">Which workflow steps take the longest</p>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={bottleneckData} layout="vertical" barSize={24}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12 }} stroke="#d1d5db" unit=" hrs" />
                <YAxis
                  type="category"
                  dataKey="step"
                  tick={{ fontSize: 11 }}
                  stroke="#d1d5db"
                  width={150}
                />
                <Tooltip
                  formatter={(value) => [`${value} hours`, 'Duration']}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="hours" radius={[0, 6, 6, 0]}>
                  {bottleneckData.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={
                        entry.hours > 3.5 ? COLORS.red : entry.hours > 2 ? COLORS.amber : COLORS.green
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      </div>

      {/* ── Heatmap-style Grid ───────────────────────────────────────── */}
      <Card variant="elevated" className="mb-8">
        <CardBody className="p-6">
          <div className="mb-1 flex items-center gap-2">
            <Activity className="h-5 w-5 text-indigo-500" />
            <h3 className="text-base font-semibold text-gray-900">Submission Activity Heatmap</h3>
          </div>
          <p className="mb-4 text-xs text-gray-500">Peak activity times by day and hour</p>
          <div className="overflow-x-auto">
            <div className="min-w-[480px]">
              <div className="mb-2 grid gap-1" style={{ gridTemplateColumns: `60px repeat(${heatmapHours.length}, 1fr)` }}>
                <div />
                {heatmapHours.map((hour) => (
                  <div key={hour} className="text-center text-xs font-medium text-gray-500">
                    {hour}
                  </div>
                ))}
              </div>
              {heatmapDays.map((day, dayIdx) => (
                <div
                  key={day}
                  className="mb-1 grid gap-1"
                  style={{ gridTemplateColumns: `60px repeat(${heatmapHours.length}, 1fr)` }}
                >
                  <div className="flex items-center text-xs font-medium text-gray-500">{day}</div>
                  {heatmapValues[dayIdx].map((val, hourIdx) => {
                    const maxVal = Math.max(...heatmapValues.flat());
                    const intensity = val / maxVal;
                    const bg =
                      intensity > 0.75
                        ? 'bg-indigo-600 text-white'
                        : intensity > 0.5
                          ? 'bg-indigo-400 text-white'
                          : intensity > 0.25
                            ? 'bg-indigo-200 text-indigo-800'
                            : 'bg-indigo-50 text-indigo-400';
                    return (
                      <div
                        key={hourIdx}
                        className={cn(
                          'flex h-10 items-center justify-center rounded-md text-xs font-semibold transition-transform hover:scale-110',
                          bg
                        )}
                      >
                        {val}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* ── Export Options ───────────────────────────────────────────── */}
      <Card variant="elevated">
        <CardBody className="p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-semibold text-gray-900">Export & Share</h3>
              <p className="mt-1 text-xs text-gray-500">Download reports or share the dashboard with your team</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" icon={<Download className="h-3.5 w-3.5" />} onClick={() => alert('Exporting as PDF...')}>
                PDF
              </Button>
              <Button variant="outline" size="sm" icon={<Download className="h-3.5 w-3.5" />} onClick={() => alert('Exporting as CSV...')}>
                CSV
              </Button>
              <Button variant="outline" size="sm" icon={<Download className="h-3.5 w-3.5" />} onClick={() => alert('Exporting as Excel...')}>
                Excel
              </Button>
              <div className="h-6 w-px bg-gray-200" />
              <Button variant="secondary" size="sm" icon={<Calendar className="h-3.5 w-3.5" />} onClick={() => alert('Report scheduled!')}>
                Schedule Report
              </Button>
              <Button variant="primary" size="sm" icon={<Users className="h-3.5 w-3.5" />} onClick={() => alert('Dashboard link copied!')}>
                Share Dashboard
              </Button>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default Analytics;
