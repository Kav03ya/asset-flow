import React, { useState } from 'react';
import { 
  Bell, 
  Check, 
  Trash2, 
  AlertCircle, 
  UserCheck, 
  Wrench, 
  Calendar,
  Lock,
  ArrowRightLeft,
  Search
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { TableContainer, Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../components/ui/Table';

interface SystemNotification {
  id: string;
  type: 'allocation' | 'maintenance' | 'booking' | 'audit' | 'transfer';
  title: string;
  content: string;
  time: string;
  isRead: boolean;
}

interface AuditLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
  ipAddress: string;
}

import mockDb from '../data/data.json';

const initialNotifications = mockDb.notifications.list as SystemNotification[];
const initialAuditLogs = mockDb.notifications.auditLogs as AuditLog[];

import { useLocalStorage } from '../hooks/useLocalStorage';

export const Notifications: React.FC = () => {
  const [notifs, setNotifs] = useLocalStorage<SystemNotification[]>('assetflow_notifications', initialNotifications);
  const [logs, setLogs] = useLocalStorage<AuditLog[]>('assetflow_auditlogs', initialAuditLogs);
  const [logSearch, setLogSearch] = useState('');

  const unreadCount = notifs.filter(n => !n.isRead).length;

  const handleMarkAsRead = (id: string) => {
    setNotifs(notifs.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const handleMarkAllRead = () => {
    setNotifs(notifs.map(n => ({ ...n, isRead: true })));
  };

  const handleClearNotif = (id: string) => {
    setNotifs(notifs.filter(n => n.id !== id));
  };

  const filteredLogs = logs.filter(l => 
    l.actor.toLowerCase().includes(logSearch.toLowerCase()) ||
    l.action.toLowerCase().includes(logSearch.toLowerCase()) ||
    l.target.toLowerCase().includes(logSearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-2 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-text-primary">System Logs & Alerts</h1>
          <p className="text-sm text-brand-text-secondary">Track operational actions and audit changes made by directors and staff.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: User Notifications inbox */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base flex items-center">
                <Bell className="w-4 h-4 mr-1.5 text-brand-primary" /> Notifications Inbox
              </CardTitle>
              <CardDescription className="text-xs">You have {unreadCount} unread alert notices</CardDescription>
            </div>
            {unreadCount > 0 && (
              <Button variant="ghost" size="sm" onClick={handleMarkAllRead} className="text-[10px] text-brand-primary font-semibold hover:bg-brand-primary-bgLight/40 py-1 px-1.5">
                Mark all read
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-3">
            {notifs.length === 0 ? (
              <div className="text-center py-6 text-brand-text-secondary text-xs">
                Inbox clean. No alert notifications.
              </div>
            ) : (
              <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
                {notifs.map(n => (
                  <div 
                    key={n.id} 
                    className={`p-3 border rounded-enterprise transition-all relative ${
                      n.isRead ? 'bg-white border-brand-border' : 'bg-brand-primary-bgSoft border-brand-primary-bgLight shadow-soft'
                    }`}
                  >
                    <div className="flex items-start space-x-2.5">
                      <div className={`p-1 rounded-full mt-0.5 ${
                        n.type === 'allocation' ? 'bg-brand-primary-bgSoft text-brand-primary' :
                        n.type === 'maintenance' ? 'bg-amber-50 text-brand-maintenance' :
                        n.type === 'booking' ? 'bg-brand-primary-bgSoft text-brand-primary' :
                        n.type === 'transfer' ? 'bg-brand-primary-bgSoft text-brand-primary-light' :
                        'bg-red-50 text-brand-danger'
                      }`}>
                        {n.type === 'allocation' ? <UserCheck className="w-3.5 h-3.5" /> :
                         n.type === 'maintenance' ? <Wrench className="w-3.5 h-3.5" /> :
                         n.type === 'booking' ? <Calendar className="w-3.5 h-3.5" /> :
                         n.type === 'transfer' ? <ArrowRightLeft className="w-3.5 h-3.5" /> :
                         <AlertCircle className="w-3.5 h-3.5" />}
                      </div>
                      <div className="flex-1 text-xs pr-4">
                        <div className="font-semibold text-brand-text-primary flex items-center justify-between">
                          <span>{n.title}</span>
                          {!n.isRead && <span className="w-1.5 h-1.5 bg-brand-primary rounded-full" />}
                        </div>
                        <p className="text-[11px] text-brand-text-secondary mt-1 leading-relaxed">{n.content}</p>
                        <span className="text-[9px] text-brand-text-secondary mt-1.5 block font-medium">{n.time}</span>
                      </div>
                    </div>

                    {/* Actions Panel */}
                    <div className="absolute right-2 top-2 flex space-x-1">
                      {!n.isRead && (
                        <button 
                          onClick={() => handleMarkAsRead(n.id)}
                          className="p-1 hover:bg-slate-100 rounded text-brand-primary"
                          title="Mark as read"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                      )}
                      <button 
                        onClick={() => handleClearNotif(n.id)}
                        className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-brand-danger"
                        title="Delete Alert"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right column: Global actions audit log ledger */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 flex flex-col md:flex-row md:items-center md:justify-between space-y-2 md:space-y-0">
            <div>
              <CardTitle>Security & Operations Audit Trail</CardTitle>
              <CardDescription>Immutable chronological register of structural changes and allocations.</CardDescription>
            </div>
            <div className="relative w-full md:w-48">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Search audit trail..."
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                className="w-full h-8 bg-brand-secondary-bg border border-brand-border rounded-enterprise pl-8 pr-3 text-xs focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
              />
            </div>
          </CardHeader>
          <CardContent>
            <TableContainer>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Log ID</TableHead>
                    <TableHead>User / Actor</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Target Entity</TableHead>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>IP Address</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLogs.map(l => (
                    <TableRow key={l.id}>
                      <TableCell className="font-mono text-xs font-semibold text-slate-500">{l.id}</TableCell>
                      <TableCell className="font-semibold text-brand-text-primary text-xs">{l.actor}</TableCell>
                      <TableCell>
                        <span className="text-xs font-medium bg-brand-secondary-bg text-brand-secondary-dark px-2 py-0.5 rounded-full border border-brand-secondary-light">
                          {l.action}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs font-medium text-brand-text-secondary">{l.target}</TableCell>
                      <TableCell className="text-xs font-mono text-brand-text-secondary">{l.timestamp}</TableCell>
                      <TableCell className="text-xs font-mono text-brand-text-secondary">{l.ipAddress}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
