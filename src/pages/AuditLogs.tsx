import React, { useState, useMemo } from 'react';
import { Download, List, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import Card, { CardBody } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import SearchInput from '../components/ui/SearchInput';
import Select from '../components/ui/Select';
import Avatar from '../components/ui/Avatar';
import { cn } from '../lib/utils';

interface AuditLogEntry {
  id: string;
  user: string;
  action: string;
  timestamp: string;
  module: string;
  details: string;
  avatar: string;
}

const mockLogs: AuditLogEntry[] = [
  { id: 'LOG-001', user: 'Admin', action: 'Login', timestamp: '2026-06-06 09:15:00', module: 'Authentication', details: 'Admin logged in from IP 192.168.1.100', avatar: 'AD' },
  { id: 'LOG-002', user: 'Rajesh Kumar', action: 'Form Approved', timestamp: '2026-06-06 10:30:00', module: 'Workflows', details: 'PAN Card Application SUB-002 approved', avatar: 'RK' },
  { id: 'LOG-003', user: 'System', action: 'Payment Received', timestamp: '2026-06-06 11:45:00', module: 'Payments', details: '₹2,500 received via UPI for SUB-001', avatar: 'SY' },
  { id: 'LOG-004', user: 'Vikram Singh', action: 'Form Rejected', timestamp: '2026-06-06 12:20:00', module: 'Workflows', details: 'Aadhaar Correction SUB-005 rejected', avatar: 'VS' },
  { id: 'LOG-005', user: 'Admin', action: 'Vendor Updated', timestamp: '2026-06-05 14:10:00', module: 'Vendors', details: 'Vendor VEN-007 status changed to inactive', avatar: 'AD' },
  { id: 'LOG-006', user: 'Priya Sharma', action: 'Form Approved', timestamp: '2026-06-05 15:30:00', module: 'Workflows', details: 'Partnership Deed SUB-008 approved', avatar: 'PS' },
  { id: 'LOG-007', user: 'System', action: 'Invoice Generated', timestamp: '2026-06-05 16:00:00', module: 'Payments', details: 'Invoice INV-2026-0456 generated for ORD-2026-1198', avatar: 'SY' },
  { id: 'LOG-008', user: 'Amit Patel', action: 'Form Assigned', timestamp: '2026-06-05 16:45:00', module: 'Workflows', details: 'Company Registration SUB-003 assigned to Amit Patel', avatar: 'AP' },
  { id: 'LOG-009', user: 'Admin', action: 'Report Exported', timestamp: '2026-06-04 17:30:00', module: 'Forms', details: 'Monthly revenue report exported for May 2026', avatar: 'AD' },
  { id: 'LOG-010', user: 'Ananya Reddy', action: 'Form Approved', timestamp: '2026-06-04 18:15:00', module: 'Workflows', details: 'FSSAI License SUB-006 approved', avatar: 'AR' },
  { id: 'LOG-011', user: 'Admin', action: 'User Created', timestamp: '2026-06-04 09:00:00', module: 'Authentication', details: 'New vendor Neha Joshi added to system', avatar: 'AD' },
  { id: 'LOG-012', user: 'System', action: 'Payment Failed', timestamp: '2026-06-03 14:20:00', module: 'Payments', details: 'Payment of ₹500 failed for SUB-005', avatar: 'SY' },
];

const actionStyles: Record<string, { bg: string; text: string }> = {
  'Login': { bg: 'bg-purple-100', text: 'text-purple-700' },
  'Form Approved': { bg: 'bg-green-100', text: 'text-green-700' },
  'Form Rejected': { bg: 'bg-red-100', text: 'text-red-700' },
  'Payment Received': { bg: 'bg-green-100', text: 'text-green-700' },
  'Payment Failed': { bg: 'bg-red-100', text: 'text-red-700' },
  'Vendor Updated': { bg: 'bg-blue-100', text: 'text-blue-700' },
  'Invoice Generated': { bg: 'bg-amber-100', text: 'text-amber-700' },
  'Form Assigned': { bg: 'bg-blue-100', text: 'text-blue-700' },
  'Report Exported': { bg: 'bg-indigo-100', text: 'text-indigo-700' },
  'User Created': { bg: 'bg-green-100', text: 'text-green-700' },
};

const moduleOptions = [
  { value: 'all', label: 'All Modules' },
  { value: 'Authentication', label: 'Authentication' },
  { value: 'Workflows', label: 'Workflows' },
  { value: 'Payments', label: 'Payments' },
  { value: 'Vendors', label: 'Vendors' },
  { value: 'Forms', label: 'Forms' },
];

const ITEMS_PER_PAGE = 8;

const AuditLogs: React.FC = () => {
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'timeline'>('table');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredLogs = useMemo(() => {
    return mockLogs.filter((log) => {
      const matchesSearch =
        log.user.toLowerCase().includes(search.toLowerCase()) ||
        log.action.toLowerCase().includes(search.toLowerCase()) ||
        log.details.toLowerCase().includes(search.toLowerCase());
      const matchesModule = moduleFilter === 'all' || log.module === moduleFilter;
      let matchesDate = true;
      if (dateFrom) matchesDate = matchesDate && log.timestamp >= dateFrom;
      if (dateTo) matchesDate = matchesDate && log.timestamp <= dateTo + ' 23:59:59';
      return matchesSearch && matchesModule && matchesDate;
    });
  }, [search, moduleFilter, dateFrom, dateTo]);

  const totalPages = Math.ceil(filteredLogs.length / ITEMS_PER_PAGE);
  const paginatedLogs = filteredLogs.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const getActionStyle = (action: string) => {
    return actionStyles[action] || { bg: 'bg-gray-100', text: 'text-gray-700' };
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Audit Logs</h1>
          <p className="mt-1 text-sm text-gray-500">Track all system activities and changes</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex rounded-lg border border-gray-200 bg-white">
            <button
              onClick={() => setViewMode('table')}
              className={cn('flex items-center gap-1.5 rounded-l-lg px-3 py-2 text-sm font-medium transition-colors', viewMode === 'table' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-50')}
            >
              <List className="h-4 w-4" /> Table
            </button>
            <button
              onClick={() => setViewMode('timeline')}
              className={cn('flex items-center gap-1.5 rounded-r-lg px-3 py-2 text-sm font-medium transition-colors', viewMode === 'timeline' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-50')}
            >
              <Clock className="h-4 w-4" /> Timeline
            </button>
          </div>
          <Button variant="secondary" icon={<Download className="h-4 w-4" />} onClick={() => alert('Audit logs exported!')}>Export</Button>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search logs..." className="sm:col-span-2" />
        <Select options={moduleOptions} value={moduleFilter} onChange={setModuleFilter} />
        <div className="flex gap-2">
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
        </div>
      </div>

      {viewMode === 'table' ? (
        <Card variant="elevated" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-4 py-3 font-medium text-gray-600">User</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Action</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Module</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Details</th>
                  <th className="px-4 py-3 font-medium text-gray-600">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {paginatedLogs.map((log) => {
                  const style = getActionStyle(log.action);
                  return (
                    <tr key={log.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={log.user} size="sm" />
                          <span className="font-medium text-gray-900">{log.user}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', style.bg, style.text)}>
                          {log.action}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{log.module}</td>
                      <td className="max-w-xs truncate px-4 py-3 text-gray-500">{log.details}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-gray-500">{log.timestamp}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">
              <span className="text-sm text-gray-500">
                Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredLogs.length)} of {filteredLogs.length}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={cn('min-w-[32px] rounded-lg px-2 py-1 text-sm font-medium transition-colors', page === currentPage ? 'bg-indigo-600 text-white' : 'text-gray-700 hover:bg-gray-100')}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </Card>
      ) : (
        <div className="relative ml-4 border-l-2 border-gray-200 pl-8">
          {filteredLogs.map((log) => {
            const style = getActionStyle(log.action);
            return (
              <div key={log.id} className="relative mb-8 last:mb-0">
                <div className={cn('absolute -left-[41px] top-1 flex h-8 w-8 items-center justify-center rounded-full border-4 border-gray-50', style.bg)}>
                  <span className={cn('text-xs font-bold', style.text)}>
                    {log.user.charAt(0)}
                  </span>
                </div>
                <Card variant="elevated">
                  <CardBody className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">{log.user}</span>
                          <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium', style.bg, style.text)}>
                            {log.action}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-gray-600">{log.details}</p>
                      </div>
                      <span className="text-xs text-gray-400">{log.timestamp}</span>
                    </div>
                    <Badge variant="neutral" className="mt-2 text-[10px]">{log.module}</Badge>
                  </CardBody>
                </Card>
              </div>
            );
          })}
        </div>
      )}

      {filteredLogs.length === 0 && (
        <div className="py-16 text-center">
          <Clock className="mx-auto mb-4 h-12 w-12 text-gray-300" />
          <p className="text-gray-500">No audit logs found matching your criteria</p>
        </div>
      )}
    </div>
  );
};

export default AuditLogs;
