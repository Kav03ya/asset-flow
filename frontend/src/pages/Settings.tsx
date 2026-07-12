import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';

type SettingTab = 'general' | 'notifications' | 'security';

export const Settings: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<SettingTab>('general');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // General Settings Form state
  const [orgName, setOrgName] = useState('AssetFlow Global Corp');
  const [primaryCurrency, setPrimaryCurrency] = useState('USD');
  const [dateFormat, setDateFormat] = useState('YYYY-MM-DD');

  // Notification Preferences state
  const [notifyAllocation, setNotifyAllocation] = useState(true);
  const [notifyMaintenance, setNotifyMaintenance] = useState(true);
  const [notifyAudits, setNotifyAudits] = useState(false);
  const [notifyOverdue, setNotifyOverdue] = useState(true);

  // Security Settings state
  const [sessionTimeout, setSessionTimeout] = useState('60');
  const [twoFactor, setTwoFactor] = useState(true);
  const [backupSchedule, setBackupSchedule] = useState('weekly');

  const triggerSaveAlert = (section: string) => {
    setSuccessMsg(`${section} preferences saved successfully!`);
    setTimeout(() => {
      setSuccessMsg(null);
    }, 4000);
  };

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    triggerSaveAlert('General organizational');
  };

  const handleSaveNotifications = (e: React.FormEvent) => {
    e.preventDefault();
    triggerSaveAlert('Notification dispatch');
  };

  const handleSaveSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    triggerSaveAlert('System security and backup');
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-2 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-text-primary">System Settings</h1>
          <p className="text-sm text-brand-text-secondary">Configure organizational parameters, alert rules, and audit retention schedules.</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="info">{user?.role} Mode</Badge>
        </div>
      </div>

      {successMsg && (
        <Alert variant="success" title="Settings Updated" onClose={() => setSuccessMsg(null)}>
          {successMsg}
        </Alert>
      )}

      {/* Settings layout split: navigation list and content card */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Navigation Sidebar List */}
        <div className="space-y-1.5">
          <button
            onClick={() => setActiveTab('general')}
            className={`w-full text-left px-4 py-3 text-sm font-medium rounded-enterprise transition-colors ${
              activeTab === 'general'
                ? 'bg-white text-brand-primary border border-brand-border shadow-soft'
                : 'text-brand-text-secondary hover:bg-white/50 hover:text-brand-text-primary'
            }`}
          >
            General Settings
          </button>
          
          <button
            onClick={() => setActiveTab('notifications')}
            className={`w-full text-left px-4 py-3 text-sm font-medium rounded-enterprise transition-colors ${
              activeTab === 'notifications'
                ? 'bg-white text-brand-primary border border-brand-border shadow-soft'
                : 'text-brand-text-secondary hover:bg-white/50 hover:text-brand-text-primary'
            }`}
          >
            Notification Rules
          </button>

          <button
            onClick={() => setActiveTab('security')}
            className={`w-full text-left px-4 py-3 text-sm font-medium rounded-enterprise transition-colors ${
              activeTab === 'security'
                ? 'bg-white text-brand-primary border border-brand-border shadow-soft'
                : 'text-brand-text-secondary hover:bg-white/50 hover:text-brand-text-primary'
            }`}
          >
            Security & System
          </button>
        </div>

        {/* Content Card Panel */}
        <div className="md:col-span-3">
          
          {/* Tab 1: General Settings */}
          {activeTab === 'general' && (
            <Card>
              <form onSubmit={handleSaveGeneral}>
                <CardHeader>
                  <CardTitle>General Organizational Preferences</CardTitle>
                  <CardDescription>Setup metadata and base currency for cost tracking calculations.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    label="Organization Name"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    required
                    helperText="Appears on exported reports and official ledger sheets."
                    disabled={user?.role !== 'Admin'}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Select
                      label="Primary Cost Currency"
                      value={primaryCurrency}
                      onChange={(e) => setPrimaryCurrency(e.target.value)}
                      options={[
                        { value: 'USD', label: 'USD ($)' },
                        { value: 'EUR', label: 'EUR (€)' },
                        { value: 'GBP', label: 'GBP (£)' },
                        { value: 'INR', label: 'INR (₹)' },
                      ]}
                      disabled={user?.role !== 'Admin'}
                    />
                    <Select
                      label="Date Format System"
                      value={dateFormat}
                      onChange={(e) => setDateFormat(e.target.value)}
                      options={[
                        { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (e.g. 2026-07-12)' },
                        { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (e.g. 12/07/2026)' },
                        { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY (e.g. 07/12/2026)' },
                      ]}
                    />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="submit" className="text-xs">
                    Save General Options
                  </Button>
                </CardFooter>
              </form>
            </Card>
          )}

          {/* Tab 2: Notification Settings */}
          {activeTab === 'notifications' && (
            <Card>
              <form onSubmit={handleSaveNotifications}>
                <CardHeader>
                  <CardTitle>Global Alert Rules</CardTitle>
                  <CardDescription>Configure which events trigger dispatch logs and system notification markers.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between pb-3 border-b border-brand-border">
                      <div className="space-y-0.5">
                        <label className="text-sm font-semibold text-brand-text-primary">Email on Asset Allocations</label>
                        <p className="text-xs text-brand-text-secondary">Dispatch alert emails when an asset holder assignment occurs.</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={notifyAllocation}
                        onChange={(e) => setNotifyAllocation(e.target.checked)}
                        className="h-4.5 w-4.5 rounded border-brand-border text-brand-primary focus:ring-brand-primary mt-1"
                      />
                    </div>

                    <div className="flex items-start justify-between pb-3 border-b border-brand-border">
                      <div className="space-y-0.5">
                        <label className="text-sm font-semibold text-brand-text-primary">Email on Maintenance Updates</label>
                        <p className="text-xs text-brand-text-secondary">Notify users when tickets are approved, assigned, or completed.</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={notifyMaintenance}
                        onChange={(e) => setNotifyMaintenance(e.target.checked)}
                        className="h-4.5 w-4.5 rounded border-brand-border text-brand-primary focus:ring-brand-primary mt-1"
                      />
                    </div>

                    <div className="flex items-start justify-between pb-3 border-b border-brand-border">
                      <div className="space-y-0.5">
                        <label className="text-sm font-semibold text-brand-text-primary">Email on Audit Cycle Begins</label>
                        <p className="text-xs text-brand-text-secondary">Force email alerts to department heads when compliance audit opens.</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={notifyAudits}
                        onChange={(e) => setNotifyAudits(e.target.checked)}
                        className="h-4.5 w-4.5 rounded border-brand-border text-brand-primary focus:ring-brand-primary mt-1"
                      />
                    </div>

                    <div className="flex items-start justify-between">
                      <div className="space-y-0.5">
                        <label className="text-sm font-semibold text-brand-text-primary">Overdue Return Warning</label>
                        <p className="text-xs text-brand-text-secondary">Alert custodians when the estimated asset return timestamp has lapsed.</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={notifyOverdue}
                        onChange={(e) => setNotifyOverdue(e.target.checked)}
                        className="h-4.5 w-4.5 rounded border-brand-border text-brand-primary focus:ring-brand-primary mt-1"
                      />
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="submit" className="text-xs">
                    Save Notification Prefs
                  </Button>
                </CardFooter>
              </form>
            </Card>
          )}

          {/* Tab 3: Security & Backup Settings */}
          {activeTab === 'security' && (
            <Card>
              <form onSubmit={handleSaveSecurity}>
                <CardHeader>
                  <CardTitle>System Security & Database Backups</CardTitle>
                  <CardDescription>Setup access policies and auto-synchronization durations.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Select
                      label="Inactive Session Timeout"
                      value={sessionTimeout}
                      onChange={(e) => setSessionTimeout(e.target.value)}
                      options={[
                        { value: '15', label: '15 Minutes' },
                        { value: '30', label: '30 Minutes' },
                        { value: '60', label: '1 Hour' },
                        { value: '180', label: '3 Hours' },
                      ]}
                      disabled={user?.role !== 'Admin'}
                    />
                    <Select
                      label="Auto Ledger Backup Schedule"
                      value={backupSchedule}
                      onChange={(e) => setBackupSchedule(e.target.value)}
                      options={[
                        { value: 'daily', label: 'Daily Backup' },
                        { value: 'weekly', label: 'Weekly Backup' },
                        { value: 'monthly', label: 'Monthly Archive' },
                        { value: 'none', label: 'Disabled (Manual Only)' },
                      ]}
                      disabled={user?.role !== 'Admin'}
                    />
                  </div>

                  <div className="flex items-start justify-between pt-3 border-t border-brand-border">
                    <div className="space-y-0.5">
                      <label className="text-sm font-semibold text-brand-text-primary">Enforce Two-Factor Authentication</label>
                      <p className="text-xs text-brand-text-secondary">Mandate authenticator tokens during corporate directory sign-in.</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={twoFactor}
                      onChange={(e) => setTwoFactor(e.target.checked)}
                      className="h-4.5 w-4.5 rounded border-brand-border text-brand-primary focus:ring-brand-primary mt-1"
                      disabled={user?.role !== 'Admin'}
                    />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="submit" className="text-xs" disabled={user?.role !== 'Admin'}>
                    Commit Security Schema
                  </Button>
                </CardFooter>
              </form>
            </Card>
          )}

        </div>
      </div>
    </div>
  );
};
