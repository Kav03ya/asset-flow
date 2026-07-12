import React, { useState } from 'react';
import { 
  ClipboardList, 
  Plus, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Lock,
  ArrowRight,
  ShieldCheck,
  Percent,
  Check
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { TableContainer, Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { Alert } from '../components/ui/Alert';
import { useAuth } from '../context/AuthContext';

interface AuditItem {
  tag: string;
  name: string;
  category: string;
  expectedLocation: string;
  holder: string;
  auditStatus: 'Pending' | 'Verified' | 'Missing' | 'Damaged';
  verifiedDate?: string;
}

interface AuditCycle {
  id: string;
  name: string;
  scope: string; // e.g. "Engineering Department"
  auditor: string;
  dueDate: string;
  status: 'Draft' | 'Active' | 'Closed';
  items: AuditItem[];
}

import mockDb from '../data/data.json';

const initialCycles = mockDb.audits as AuditCycle[];

import { useLocalStorage } from '../hooks/useLocalStorage';

export const Audits: React.FC = () => {
  const { user } = useAuth();
  const isAuditorOrManager = user?.role === 'Admin' || user?.role === 'Asset Manager';

  const [cycles, setCycles] = useLocalStorage<AuditCycle[]>('assetflow_audits', initialCycles);
  const [activeCycleId, setActiveCycleId] = useState('AUD-3001');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // New Cycle form states
  const [newCycle, setNewCycle] = useState({
    name: '',
    scope: 'Engineering Department',
    auditor: '',
    dueDate: ''
  });

  const activeCycle = cycles.find(c => c.id === activeCycleId);

  // Stats calculation
  const totalItems = activeCycle?.items.length || 0;
  const verifiedCount = activeCycle?.items.filter(i => i.auditStatus === 'Verified').length || 0;
  const missingCount = activeCycle?.items.filter(i => i.auditStatus === 'Missing').length || 0;
  const damagedCount = activeCycle?.items.filter(i => i.auditStatus === 'Damaged').length || 0;
  const pendingCount = activeCycle?.items.filter(i => i.auditStatus === 'Pending').length || 0;
  const progressPercent = totalItems > 0 ? Math.round(((totalItems - pendingCount) / totalItems) * 100) : 0;

  // Handlers
  const handleMarkItemStatus = (tag: string, status: 'Verified' | 'Missing' | 'Damaged') => {
    if (activeCycle?.status === 'Closed') return;

    setCycles(cycles.map(c => {
      if (c.id === activeCycleId) {
        return {
          ...c,
          items: c.items.map(item => {
            if (item.tag === tag) {
              return { 
                ...item, 
                auditStatus: status,
                verifiedDate: new Date().toISOString().split('T')[0]
              };
            }
            return item;
          })
        };
      }
      return c;
    }));
  };

  const handleCloseCycle = () => {
    if (!activeCycleId) return;

    setCycles(cycles.map(c => {
      if (c.id === activeCycleId) {
        return { ...c, status: 'Closed' as const };
      }
      return c;
    }));

    alert(`Audit Cycle ${activeCycleId} is now locked and closed. Database discrepancy logs updated.`);
  };

  const handleCreateCycle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCycle.name || !newCycle.dueDate) return;

    // Create custom mock items depending on selected scope
    const isLogistics = newCycle.scope.includes('Logistics');
    const mockItems: AuditItem[] = isLogistics ? [
      { tag: 'AF-0082', name: 'Industrial Forklift T500', category: 'Machinery', expectedLocation: 'Warehouse B', holder: 'Warehouse Staff', auditStatus: 'Pending' },
      { tag: 'AF-0043', name: 'Tesla Model 3', category: 'Vehicles', expectedLocation: 'HQ Garage', holder: 'Robert Patrick', auditStatus: 'Pending' }
    ] : [
      { tag: 'AF-0114', name: 'MacBook Pro 16" M3', category: 'Electronics', expectedLocation: 'Engineering Hub', holder: 'Priya Sharma', auditStatus: 'Pending' },
      { tag: 'AF-0021', name: 'Ergonomic Desk Chair V2', category: 'Furniture', expectedLocation: 'Operations Floor', holder: 'Engineering Staff', auditStatus: 'Pending' }
    ];

    const added: AuditCycle = {
      id: `AUD-${cycles.length + 3001}`,
      name: newCycle.name,
      scope: newCycle.scope,
      auditor: newCycle.auditor || 'Sarah Connor',
      dueDate: newCycle.dueDate,
      status: 'Active',
      items: mockItems
    };

    setCycles([added, ...cycles]);
    setActiveCycleId(added.id);
    setIsCreateModalOpen(false);
    setNewCycle({ name: '', scope: 'Engineering Department', auditor: '', dueDate: '' });
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-2 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-text-primary">Inventory Verification Audits</h1>
          <p className="text-sm text-brand-text-secondary">Run structured verification cycles and auto-compile discrepancy sheets.</p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)} disabled={!isAuditorOrManager}>
          <Plus className="w-4 h-4 mr-1.5" /> Start Audit Cycle
        </Button>
      </div>

      {/* Select active audit dropdown */}
      <div className="flex items-center space-x-3 bg-white border border-brand-border p-4 rounded-enterprise">
        <span className="text-sm font-semibold text-brand-text-secondary">Audit Cycle:</span>
        <select
          value={activeCycleId}
          onChange={(e) => setActiveCycleId(e.target.value)}
          className="bg-white border border-brand-border text-sm rounded-lg py-1.5 px-3 focus:ring-brand-primary"
        >
          {cycles.map(c => (
            <option key={c.id} value={c.id}>
              {c.id} - {c.name} ({c.status})
            </option>
          ))}
        </select>
        {activeCycle?.status === 'Closed' && (
          <Badge variant="neutral" className="flex items-center text-xs">
            <Lock className="w-3.5 h-3.5 mr-1" /> Locked Archive
          </Badge>
        )}
      </div>

      {activeCycle && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Progress & Discrepancies Panel */}
          <div className="lg:col-span-1 space-y-6">
            {/* Audit Status Card */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Verification Progress</CardTitle>
                <CardDescription className="text-xs">Assigned Auditor: {activeCycle.auditor}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-brand-text-secondary">Completion Rate</span>
                  <span className="text-brand-primary font-mono">{progressPercent}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div 
                    className="bg-brand-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                  <div className="bg-slate-50 border border-brand-border p-2.5 rounded-lg flex items-center justify-between">
                    <span className="text-brand-text-secondary">Verified</span>
                    <span className="font-bold text-brand-success">{verifiedCount}</span>
                  </div>
                  <div className="bg-slate-50 border border-brand-border p-2.5 rounded-lg flex items-center justify-between">
                    <span className="text-brand-text-secondary">Pending</span>
                    <span className="font-bold text-slate-500">{pendingCount}</span>
                  </div>
                  <div className="bg-slate-50 border border-brand-border p-2.5 rounded-lg flex items-center justify-between">
                    <span className="text-brand-text-secondary">Missing</span>
                    <span className="font-bold text-brand-danger">{missingCount}</span>
                  </div>
                  <div className="bg-slate-50 border border-brand-border p-2.5 rounded-lg flex items-center justify-between">
                    <span className="text-brand-text-secondary">Damaged</span>
                    <span className="font-bold text-brand-warning">{damagedCount}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Discrepancy Warnings */}
            {(missingCount > 0 || damagedCount > 0) && (
              <Card className="border-red-200 bg-red-50/20">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-brand-danger flex items-center">
                    <AlertTriangle className="w-4 h-4 mr-1.5" /> Discrepancies Flagged
                  </CardTitle>
                  <CardDescription className="text-xs">Automatic notifications generated</CardDescription>
                </CardHeader>
                <CardContent className="text-xs space-y-2 text-brand-text-secondary leading-relaxed">
                  {missingCount > 0 && (
                    <p>• **{missingCount}** item(s) flagged as **Missing**. Status will automatically set to **Lost** upon cycle closure.</p>
                  )}
                  {damagedCount > 0 && (
                    <p>• **{damagedCount}** item(s) flagged as **Damaged**. Maintenance repair orders stubbed in department scheduler.</p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Closure Control */}
            {activeCycle.status === 'Active' && (
              <Button 
                onClick={handleCloseCycle} 
                className="w-full"
                disabled={pendingCount > 0 || !isAuditorOrManager}
              >
                <Lock className="w-4 h-4 mr-1.5" /> Lock & Close Audit Cycle
              </Button>
            )}
          </div>

          {/* Verification Checklist */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Asset Checklist</CardTitle>
              <CardDescription>Auditors must confirm physical presence and tag matching.</CardDescription>
            </CardHeader>
            <CardContent>
              <TableContainer>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Asset Tag</TableHead>
                      <TableHead>Asset Name</TableHead>
                      <TableHead>Expected Holder</TableHead>
                      <TableHead>Audit Status</TableHead>
                      <TableHead className="text-right">Audit Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeCycle.items.map((item) => (
                      <TableRow key={item.tag}>
                        <TableCell className="font-semibold text-brand-primary">{item.tag}</TableCell>
                        <TableCell>
                          <div className="font-medium text-brand-text-primary">{item.name}</div>
                          <div className="text-xs text-brand-text-secondary">{item.category}</div>
                        </TableCell>
                        <TableCell>{item.holder}</TableCell>
                        <TableCell>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                            item.auditStatus === 'Verified' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            item.auditStatus === 'Missing' ? 'bg-red-50 text-red-700 border-red-200' :
                            item.auditStatus === 'Damaged' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                            'bg-slate-50 text-slate-500 border-slate-200'
                          }`}>
                            {item.auditStatus}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          {activeCycle.status === 'Active' && isAuditorOrManager ? (
                            <div className="flex justify-end space-x-1">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="border-emerald-200 text-brand-success hover:bg-emerald-50 px-2 py-1 text-xs"
                                onClick={() => handleMarkItemStatus(item.tag, 'Verified')}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="border-amber-200 text-brand-warning hover:bg-amber-50 px-2 py-1 text-xs"
                                onClick={() => handleMarkItemStatus(item.tag, 'Damaged')}
                              >
                                <AlertTriangle className="w-3.5 h-3.5" />
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="border-red-200 text-brand-danger hover:bg-red-50 px-2 py-1 text-xs"
                                onClick={() => handleMarkItemStatus(item.tag, 'Missing')}
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          ) : (
                            <span className="text-xs text-brand-text-secondary italic">
                              {activeCycle.status === 'Closed' ? 'Archived' : 'Access Restricted'}
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {/* MODAL: Create Audit Cycle */}
      <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Initialize Inventory Audit Cycle">
        <form onSubmit={handleCreateCycle} className="space-y-4">
          <Input 
            label="Audit Title" 
            placeholder="e.g. Q3 Server Depot Verification" 
            required
            value={newCycle.name}
            onChange={(e) => setNewCycle({ ...newCycle, name: e.target.value })}
          />
          <Select 
            label="Scope / Target Department"
            options={[
              { value: 'Engineering Department', label: 'Engineering Department' },
              { value: 'Logistics Fleet', label: 'Logistics Fleet' },
              { value: 'HR Headquarters', label: 'HR Headquarters Office' },
            ]}
            value={newCycle.scope}
            onChange={(e) => setNewCycle({ ...newCycle, scope: e.target.value })}
          />
          <Select 
            label="Assigned Lead Auditor"
            options={[
              { value: '', label: 'Select auditor...' },
              { value: 'Michael Biehn', label: 'Michael Biehn (Asset Manager)' },
              { value: 'Sarah Connor', label: 'Sarah Connor (Admin)' },
            ]}
            required
            value={newCycle.auditor}
            onChange={(e) => setNewCycle({ ...newCycle, auditor: e.target.value })}
          />
          <Input 
            label="Cycle Target Deadline" 
            type="date"
            required
            value={newCycle.dueDate}
            onChange={(e) => setNewCycle({ ...newCycle, dueDate: e.target.value })}
          />
          <div className="flex justify-end space-x-2 pt-2 border-t border-brand-border">
            <Button variant="secondary" type="button" onClick={() => setIsCreateModalOpen(false)}>Cancel</Button>
            <Button type="submit">Activate Verification Cycle</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
