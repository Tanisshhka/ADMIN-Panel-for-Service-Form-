import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  Palette,
  Shield,
  Bell,
  Plug,
  Users,
  Save,
  Upload,
  Check,
  X,
} from 'lucide-react';
import Card, { CardBody, CardHeader } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Toggle from '../components/ui/Toggle';
import Select from '../components/ui/Select';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import { cn } from '../lib/utils';

type SettingsTab = 'general' | 'appearance' | 'security' | 'notifications' | 'integrations' | 'team';

const tabs: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
  { id: 'general', label: 'General', icon: SettingsIcon },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'integrations', label: 'Integrations', icon: Plug },
  { id: 'team', label: 'Team', icon: Users },
];

const colorSwatches = ['#4F46E5', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4'];

const integrationsInitial = [
  { id: 'google', name: 'Google Workspace', description: 'Sync contacts and calendar', connected: true, icon: 'G' },
  { id: 'slack', name: 'Slack', description: 'Get notifications in Slack', connected: true, icon: 'S' },
  { id: 'zapier', name: 'Zapier', description: 'Automate workflows with 5000+ apps', connected: false, icon: 'Z' },
  { id: 'stripe', name: 'Stripe', description: 'Process payments securely', connected: false, icon: 'S' },
];

const teamMembersInitial = [
  { id: '1', name: 'Admin', email: 'admin@example.com', role: 'admin', avatar: 'AD' },
  { id: '2', name: 'Rajesh Kumar', email: 'rajesh.kumar@vendor.com', role: 'vendor', avatar: 'RK' },
  { id: '3', name: 'Priya Sharma', email: 'priya.sharma@vendor.com', role: 'vendor', avatar: 'PS' },
  { id: '4', name: 'Amit Patel', email: 'amit.patel@vendor.com', role: 'editor', avatar: 'AP' },
];

const roleBadgeVariant: Record<string, 'success' | 'info' | 'warning' | 'purple'> = {
  admin: 'success',
  editor: 'info',
  vendor: 'warning',
  viewer: 'purple',
};

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [saved, setSaved] = useState(false);

  // General
  const [companyName, setCompanyName] = useState('Admin Dashboard');
  const [companyEmail, setCompanyEmail] = useState('admin@example.com');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [language, setLanguage] = useState('en');

  // Appearance
  const [isDark, setIsDark] = useState(false);
  const [primaryColor, setPrimaryColor] = useState('#4F46E5');

  // Security
  const [twoFactor, setTwoFactor] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState('30');
  const [passwordMinLength, setPasswordMinLength] = useState('8');
  const [requireUppercase, setRequireUppercase] = useState(true);
  const [requireNumbers, setRequireNumbers] = useState(true);
  const [requireSpecial, setRequireSpecial] = useState(false);

  // Notifications
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(false);
  const [notifFrequency, setNotifFrequency] = useState('realtime');

  // Team
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('vendor');

  // Integrations & Team state
  const [integrationsList, setIntegrationsList] = useState(integrationsInitial);
  const [teamList, setTeamList] = useState(teamMembersInitial);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const toggleIntegration = (id: string) => {
    setIntegrationsList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, connected: !item.connected } : item
      )
    );
  };

  const removeMember = (id: string) => {
    setTeamList((prev) => prev.filter((member) => member.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">Manage your application preferences and configuration</p>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sidebar tabs */}
        <div className="w-full shrink-0 lg:w-56">
          <div className="flex gap-2 overflow-x-auto lg:flex-col lg:gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-medium transition-colors',
                    activeTab === tab.id ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-100'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          {/* General */}
          {activeTab === 'general' && (
            <Card variant="elevated">
              <CardHeader>
                <h2 className="text-lg font-semibold text-gray-900">General Settings</h2>
                <p className="text-sm text-gray-500">Basic configuration for your account</p>
              </CardHeader>
              <CardBody className="space-y-6">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <Input label="Company Name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                  <Input label="Email Address" type="email" value={companyEmail} onChange={(e) => setCompanyEmail(e.target.value)} />
                </div>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <Select
                    label="Timezone"
                    value={timezone}
                    onChange={setTimezone}
                    options={[
                      { value: 'Asia/Kolkata', label: 'India (GMT+5:30)' },
                      { value: 'America/New_York', label: 'Eastern Time (GMT-5)' },
                      { value: 'Europe/London', label: 'London (GMT+0)' },
                      { value: 'Asia/Tokyo', label: 'Tokyo (GMT+9)' },
                    ]}
                  />
                  <Select
                    label="Language"
                    value={language}
                    onChange={setLanguage}
                    options={[
                      { value: 'en', label: 'English' },
                      { value: 'hi', label: 'Hindi' },
                      { value: 'es', label: 'Spanish' },
                      { value: 'fr', label: 'French' },
                    ]}
                  />
                </div>
              </CardBody>
            </Card>
          )}

          {/* Appearance */}
          {activeTab === 'appearance' && (
            <Card variant="elevated">
              <CardHeader>
                <h2 className="text-lg font-semibold text-gray-900">Appearance</h2>
                <p className="text-sm text-gray-500">Customize how the dashboard looks</p>
              </CardHeader>
              <CardBody className="space-y-6">
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Dark Mode</p>
                    <p className="text-xs text-gray-500">Switch between light and dark themes</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-500">Light</span>
                    <Toggle checked={isDark} onChange={setIsDark} />
                    <span className="text-sm text-gray-500">Dark</span>
                  </div>
                </div>
                <div>
                  <label className="mb-3 block text-sm font-medium text-gray-700">Primary Color</label>
                  <div className="flex flex-wrap gap-3">
                    {colorSwatches.map((color) => (
                      <button
                        key={color}
                        onClick={() => setPrimaryColor(color)}
                        className={cn(
                          'h-10 w-10 rounded-full transition-transform hover:scale-110',
                          primaryColor === color && 'ring-2 ring-offset-2 ring-gray-400'
                        )}
                        style={{ backgroundColor: color }}
                      >
                        {primaryColor === color && <Check className="mx-auto h-5 w-5 text-white" />}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="mb-3 block text-sm font-medium text-gray-700">Logo</label>
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 text-gray-400">
                      <Upload className="h-6 w-6" />
                    </div>
                    <div>
                      <Button variant="outline" size="sm" icon={<Upload className="h-4 w-4" />} onClick={() => alert('File upload dialog would open here')}>Upload Logo</Button>
                      <p className="mt-1 text-xs text-gray-500">SVG, PNG or JPG (max 2MB)</p>
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>
          )}

          {/* Security */}
          {activeTab === 'security' && (
            <Card variant="elevated">
              <CardHeader>
                <h2 className="text-lg font-semibold text-gray-900">Security</h2>
                <p className="text-sm text-gray-500">Manage security settings</p>
              </CardHeader>
              <CardBody className="space-y-6">
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Two-Factor Authentication</p>
                    <p className="text-xs text-gray-500">Add an extra layer of security to your account</p>
                  </div>
                  <Toggle checked={twoFactor} onChange={setTwoFactor} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Session Timeout (minutes)</label>
                  <select
                    value={sessionTimeout}
                    onChange={(e) => setSessionTimeout(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="60">1 hour</option>
                    <option value="120">2 hours</option>
                  </select>
                </div>
                <div className="rounded-lg border border-gray-200 p-4">
                  <h3 className="mb-3 text-sm font-medium text-gray-700">Password Policy</h3>
                  <div className="space-y-3">
                    <Input
                      label="Minimum Length"
                      type="number"
                      value={passwordMinLength}
                      onChange={(e) => setPasswordMinLength(e.target.value)}
                    />
                    <Toggle checked={requireUppercase} onChange={setRequireUppercase} label="Require uppercase letters" />
                    <Toggle checked={requireNumbers} onChange={setRequireNumbers} label="Require numbers" />
                    <Toggle checked={requireSpecial} onChange={setRequireSpecial} label="Require special characters" />
                  </div>
                </div>
              </CardBody>
            </Card>
          )}

          {/* Notifications */}
          {activeTab === 'notifications' && (
            <Card variant="elevated">
              <CardHeader>
                <h2 className="text-lg font-semibold text-gray-900">Notification Settings</h2>
                <p className="text-sm text-gray-500">Configure how you receive notifications</p>
              </CardHeader>
              <CardBody className="space-y-6">
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Email Notifications</p>
                    <p className="text-xs text-gray-500">Receive notifications via email</p>
                  </div>
                  <Toggle checked={emailNotifications} onChange={setEmailNotifications} />
                </div>
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm font-medium text-gray-700">SMS Notifications</p>
                    <p className="text-xs text-gray-500">Receive notifications via SMS</p>
                  </div>
                  <Toggle checked={smsNotifications} onChange={setSmsNotifications} />
                </div>
                <Select
                  label="Notification Frequency"
                  value={notifFrequency}
                  onChange={setNotifFrequency}
                  options={[
                    { value: 'realtime', label: 'Real-time' },
                    { value: 'hourly', label: 'Hourly digest' },
                    { value: 'daily', label: 'Daily digest' },
                    { value: 'weekly', label: 'Weekly digest' },
                  ]}
                />
              </CardBody>
            </Card>
          )}

          {/* Integrations */}
          {activeTab === 'integrations' && (
            <Card variant="elevated">
              <CardHeader>
                <h2 className="text-lg font-semibold text-gray-900">Integrations</h2>
                <p className="text-sm text-gray-500">Connect with third-party services</p>
              </CardHeader>
              <CardBody>
                <div className="space-y-4">
                  {integrationsList.map((integration) => (
                    <div key={integration.id} className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
                      <div className="flex items-center gap-4">
                        <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold text-white', integration.connected ? 'bg-green-500' : 'bg-gray-400')}>
                          {integration.icon}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{integration.name}</p>
                          <p className="text-xs text-gray-500">{integration.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {integration.connected && <Badge variant="success" dot>Connected</Badge>}
                        <Button
                          variant={integration.connected ? 'ghost' : 'primary'}
                          size="sm"
                          onClick={() => toggleIntegration(integration.id)}
                        >
                          {integration.connected ? 'Disconnect' : 'Connect'}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          )}

          {/* Team */}
          {activeTab === 'team' && (
            <Card variant="elevated">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">Team Members</h2>
                    <p className="text-sm text-gray-500">Manage your team and their roles</p>
                  </div>
                  <Button size="sm" icon={<Users className="h-4 w-4" />} onClick={() => setShowInviteModal(true)}>
                    Invite Member
                  </Button>
                </div>
              </CardHeader>
              <CardBody>
                <div className="space-y-3">
                  {teamList.map((member) => (
                    <div key={member.id} className="flex items-center justify-between rounded-lg border border-gray-200 p-4">
                      <div className="flex items-center gap-4">
                        <Avatar name={member.name} size="md" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{member.name}</p>
                          <p className="text-xs text-gray-500">{member.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={roleBadgeVariant[member.role] || 'neutral'}>{member.role}</Badge>
                        {member.role !== 'admin' && (
                          <button
                            onClick={() => removeMember(member.id)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          )}

          {/* Save Button */}
          <div className="mt-6 flex justify-end">
            <Button onClick={handleSave} icon={saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}>
              {saved ? 'Saved!' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowInviteModal(false)} />
          <div className="relative z-10 w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Invite Team Member</h2>
            <div className="space-y-4">
              <Input label="Email Address" type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="colleague@example.com" />
              <Select
                label="Role"
                value={inviteRole}
                onChange={setInviteRole}
                options={[
                  { value: 'admin', label: 'Admin' },
                  { value: 'editor', label: 'Editor' },
                  { value: 'vendor', label: 'Vendor' },
                  { value: 'viewer', label: 'Viewer' },
                ]}
              />
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setShowInviteModal(false)}>Cancel</Button>
              <Button disabled={!inviteEmail.trim()} onClick={() => { if (inviteEmail) { alert('Invitation sent to ' + inviteEmail); setInviteEmail(''); setShowInviteModal(false); } }}>Send Invite</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
