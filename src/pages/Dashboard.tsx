import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Store,
  FileText,
  Inbox,
  Workflow,
  Clock,
  IndianRupee,
  CheckCircle,
  XCircle,
  TrendingUp,
  TrendingDown,
  Calendar,
  ArrowUpRight,
  Plus,
  Users,
  GitBranch,
  Download,
  MessageSquare,
  Send,
  CreditCard,
  Eye,
  AlertTriangle,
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
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import Badge from '../components/ui/Badge';
import { cn } from '../lib/utils';
import {
  dashboardKPIs,
  submissionTrends,
  revenueData,
  workflowDistribution,
  vendorPerformance,
  recentActivity,
} from '../data/mock-data';

const iconMap: Record<string, React.ElementType> = {
  Store,
  FileText,
  Inbox,
  Workflow,
  Clock,
  IndianRupee,
  CheckCircle,
  XCircle,
  AlertTriangle,
};

const COLORS = {
  indigo: '#4F46E5',
  blue: '#3B82F6',
  green: '#10B981',
  amber: '#F59E0B',
  red: '#EF4444',
  purple: '#8B5CF6',
};

const activityTypeConfig: Record<
  string,
  { icon: React.ElementType; bg: string; text: string; badge: 'info' | 'success' | 'danger' | 'warning' | 'purple' }
> = {
  submission: { icon: Send, bg: 'bg-blue-100', text: 'text-blue-600', badge: 'info' },
  approval: { icon: CheckCircle, bg: 'bg-green-100', text: 'text-green-600', badge: 'success' },
  rejection: { icon: XCircle, bg: 'bg-red-100', text: 'text-red-600', badge: 'danger' },
  payment: { icon: CreditCard, bg: 'bg-amber-100', text: 'text-amber-600', badge: 'warning' },
  review: { icon: Eye, bg: 'bg-purple-100', text: 'text-purple-600', badge: 'purple' },
};

const formatINR = (value: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(value);

const today = new Date().toLocaleDateString('en-IN', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

/* ─── Sparkline Card ────────────────────────────────────────────────── */

const SparklineChart: React.FC<{ data: number[]; color: string }> = ({ data, color }) => {
  const chartData = data.map((value, i) => ({ idx: i, value }));
  return (
    <ResponsiveContainer width="100%" height={40}>
      <LineChart data={chartData}>
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          dot={false}
          activeDot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

/* ─── KPI Card ──────────────────────────────────────────────────────── */

const KPICard: React.FC<{ kpi: (typeof dashboardKPIs)[number] }> = ({ kpi }) => {
  const Icon = iconMap[kpi.icon] || FileText;
  const isPositive = kpi.changeType === 'up';
  const sparkColor = '#ffffff';

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white shadow-lg transition-all duration-300 hover:scale-[1.03] hover:shadow-xl cursor-default',
        kpi.gradient
      )}
    >
      {/* Decorative circles */}
      <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-white/10" />
      <div className="absolute -bottom-6 -left-6 h-20 w-20 rounded-full bg-white/5" />

      <div className="relative z-10">
        <div className="flex items-start justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
            <Icon className="h-5 w-5 text-white" />
          </div>
          <div
            className={cn(
              'flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold',
              isPositive ? 'bg-white/20 text-white' : 'bg-white/20 text-white/80'
            )}
          >
            {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {kpi.title === 'Rejection Rate' || kpi.title === 'Failed Payments' ? '' : '+'}{kpi.change}
          </div>
        </div>
        <div className="mt-4">
          <p className="text-sm font-medium text-white/80">{kpi.title}</p>
          <p className="mt-1 text-3xl font-bold tracking-tight">{kpi.value}</p>
          {kpi.subtitle && (
            <p className="mt-0.5 text-xs text-white/60">{kpi.subtitle}</p>
          )}
        </div>
        <div className="mt-3 opacity-80">
          <SparklineChart data={kpi.sparkline} color={sparkColor} />
        </div>
      </div>
    </div>
  );
};

/* ─── Chart Tooltip ─────────────────────────────────────────────────── */

const CustomTooltip: React.FC<{ active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }> = ({
  active,
  payload,
  label,
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg">
      <p className="mb-1.5 text-xs font-semibold text-gray-500">{label}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2 text-sm">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-gray-600">{entry.name}:</span>
          <span className="font-semibold text-gray-900">
            {entry.name === 'revenue' || entry.name === 'expenses' ? formatINR(entry.value) : entry.value.toLocaleString('en-IN')}
          </span>
        </div>
      ))}
    </div>
  );
};

/* ─── Custom Pie Legend ──────────────────────────────────────────────── */

const PieLegend: React.FC = () => (
  <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1">
    {workflowDistribution.map((entry) => (
      <div key={entry.name} className="flex items-center gap-1.5 text-xs text-gray-600">
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
        {entry.name}
      </div>
    ))}
  </div>
);

/* ─── Main Dashboard ────────────────────────────────────────────────── */

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 p-4 sm:p-6 lg:p-8">
      {/* ── Page Header ──────────────────────────────────────────────── */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            <span className="bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
              Dashboard
            </span>
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome back, Admin. Here's what's happening today.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-gray-200/60 bg-white/80 px-4 py-2.5 text-sm text-gray-600 shadow-sm backdrop-blur-sm">
          <Calendar className="h-4 w-4 text-indigo-400" />
          {today}
        </div>
      </div>

      {/* ── KPI Cards ────────────────────────────────────────────────── */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {dashboardKPIs.map((kpi) => (
          <KPICard key={kpi.id} kpi={kpi} />
        ))}
      </div>

      {/* ── Charts Section ───────────────────────────────────────────── */}
      <div className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Submission Trends */}
        <div className="rounded-2xl border border-gray-200/60 bg-white/80 p-6 shadow-sm backdrop-blur-sm transition-shadow hover:shadow-md">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-md shadow-blue-500/25">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-gray-900">Submission Trends</h3>
              <p className="text-xs text-gray-500">Monthly submissions, approvals & rejections</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={submissionTrends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#d1d5db" />
              <YAxis tick={{ fontSize: 12 }} stroke="#d1d5db" />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="top"
                height={36}
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 12 }}
              />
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
        </div>

        {/* Revenue Trends */}
        <div className="rounded-2xl border border-gray-200/60 bg-white/80 p-6 shadow-sm backdrop-blur-sm transition-shadow hover:shadow-md">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-500/25">
              <IndianRupee className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-gray-900">Revenue Trends</h3>
              <p className="text-xs text-gray-500">Monthly revenue vs expenses (INR)</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.indigo} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={COLORS.indigo} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#d1d5db" />
              <YAxis tick={{ fontSize: 12 }} stroke="#d1d5db" tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="top"
                height={36}
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 12 }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                name="revenue"
                stroke={COLORS.indigo}
                strokeWidth={2.5}
                fill="url(#revGradient)"
                dot={{ r: 3, fill: COLORS.indigo }}
                activeDot={{ r: 5 }}
              />
              <Area
                type="monotone"
                dataKey="expenses"
                name="expenses"
                stroke={COLORS.amber}
                strokeWidth={2}
                fill="transparent"
                dot={{ r: 2, fill: COLORS.amber }}
                activeDot={{ r: 4 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Workflow Distribution */}
        <div className="rounded-2xl border border-gray-200/60 bg-white/80 p-6 shadow-sm backdrop-blur-sm transition-shadow hover:shadow-md">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/25">
              <GitBranch className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-gray-900">Workflow Distribution</h3>
              <p className="text-xs text-gray-500">Current status breakdown of all workflows</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={workflowDistribution}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={4}
                dataKey="value"
                stroke="none"
              >
                {workflowDistribution.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name) => [`${value}%`, name]}
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb',
                  fontSize: 12,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <PieLegend />
        </div>

        {/* Vendor Performance */}
        <div className="rounded-2xl border border-gray-200/60 bg-white/80 p-6 shadow-sm backdrop-blur-sm transition-shadow hover:shadow-md">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-md shadow-violet-500/25">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-gray-900">Vendor Performance</h3>
              <p className="text-xs text-gray-500">Top vendors ranked by performance score</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={vendorPerformance} layout="vertical" barSize={20}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12 }} stroke="#d1d5db" />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 12 }}
                stroke="#d1d5db"
                width={110}
              />
              <Tooltip
                formatter={(value, name) => [`${value}%`, name]}
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb',
                  fontSize: 12,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                }}
              />
              <Bar dataKey="performance" radius={[0, 8, 8, 0]}>
                {vendorPerformance.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={index < 2 ? COLORS.indigo : index < 4 ? COLORS.blue : COLORS.purple}
                    fillOpacity={1 - index * 0.08}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Bottom Section: Activity + Quick Actions ─────────────────── */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recent Activity Feed */}
        <div className="rounded-2xl border border-gray-200/60 bg-white/80 p-6 shadow-sm backdrop-blur-sm xl:col-span-2 transition-shadow hover:shadow-md">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25">
                <MessageSquare className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900">Recent Activity</h3>
                <p className="text-xs text-gray-500">Latest actions across your platform</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/responses')}
              className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-100"
            >
              View All
            </button>
          </div>
          <div className="space-y-1">
            {recentActivity.map((activity) => {
              const config = activityTypeConfig[activity.type] || activityTypeConfig.submission;
              const ActivityIcon = config.icon;
              return (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 rounded-xl p-3 transition-all duration-200 hover:bg-gradient-to-r hover:from-gray-50 hover:to-transparent"
                >
                  <div
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-sm',
                      config.bg
                    )}
                  >
                    <ActivityIcon className={cn('h-4 w-4', config.text)} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-snug text-gray-700">{activity.message}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-xs text-gray-400">{activity.time}</span>
                      <Badge variant={config.badge} dot>
                        {activity.type}
                      </Badge>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-2xl border border-gray-200/60 bg-white/80 p-6 shadow-sm backdrop-blur-sm transition-shadow hover:shadow-md">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md shadow-amber-500/25">
              <ArrowUpRight className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-gray-900">Quick Actions</h3>
              <p className="text-xs text-gray-500">Frequently used actions</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Create New Form', icon: Plus, gradient: 'from-blue-500 to-indigo-600', shadow: 'shadow-blue-500/25', onClick: () => navigate('/forms') },
              { label: 'Add Vendor', icon: Users, gradient: 'from-emerald-500 to-green-600', shadow: 'shadow-emerald-500/25', onClick: () => navigate('/vendors') },
              { label: 'Create Workflow', icon: GitBranch, gradient: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-500/25', onClick: () => navigate('/workflows') },
              { label: 'Export Reports', icon: Download, gradient: 'from-violet-500 to-purple-600', shadow: 'shadow-violet-500/25', onClick: () => alert('Reports exported successfully!') },
            ].map((action) => {
              const ActionIcon = action.icon;
              return (
                <button
                  key={action.label}
                  onClick={action.onClick}
                  className={cn(
                    'flex flex-col items-center gap-2.5 rounded-2xl border-0 bg-gradient-to-br p-5 text-center text-white shadow-lg transition-all duration-300 hover:scale-[1.05] hover:shadow-xl',
                    action.gradient,
                    action.shadow
                  )}
                >
                  <ActionIcon className="h-6 w-6" />
                  <span className="text-xs font-semibold leading-tight">{action.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
