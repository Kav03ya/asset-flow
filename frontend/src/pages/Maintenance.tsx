import React, { useState } from 'react';
import { 
  Wrench, 
  Plus, 
  Check, 
  X, 
  UserCheck, 
  Play, 
  CheckCircle,
  AlertTriangle,
  Info,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { TableContainer, Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { useAuth } from '../context/AuthContext';

interface MaintenanceOrder {
  id: string;
  assetTag: string;
  assetName: string;
  issue: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'Approved' | 'Assigned' | 'In Progress' | 'Resolved';
  raisedBy: string;
  technician?: string;
  dateCreated: string;
}

import mockDb from '../data/data.json';

const initialOrders = mockDb.maintenance as MaintenanceOrder[];

import { useLocalStorage } from '../hooks/useLocalStorage';

export const Maintenance: React.FC = () => {
  const { user } = useAuth();
  const isManager = user?.role === 'Admin' || user?.role === 'Asset Manager';

  const [orders, setOrders] = useLocalStorage<MaintenanceOrder[]>('assetflow_maintenance', initialOrders);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [activeFilterTab, setActiveFilterTab] = useState<'All' | 'Pending' | 'Active' | 'Resolved'>('All');

  // Form state
  const [newRequest, setNewRequest] = useState({
    assetTag: '',
    assetName: '',
    issue: '',
    priority: 'Medium' as 'Low' | 'Medium' | 'High'
  });

  const [technicianName, setTechnicianName] = useState('');
  const [assigningOrder, setAssigningOrder] = useState<MaintenanceOrder | null>(null);

  // Filters matching
  const filteredOrders = orders.filter(o => {
    if (activeFilterTab === 'Pending') return o.status === 'Pending';
    if (activeFilterTab === 'Active') return o.status === 'Approved' || o.status === 'Assigned' || o.status === 'In Progress';
    if (activeFilterTab === 'Resolved') return o.status === 'Resolved';
    return true;
  });

  // Actions
  const handleRaiseRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRequest.assetTag || !newRequest.issue || !newRequest.assetName) return;

    const added: MaintenanceOrder = {
      id: `MN-${orders.length + 2001}`,
      assetTag: newRequest.assetTag,
      assetName: newRequest.assetName,
      issue: newRequest.issue,
      priority: newRequest.priority,
      status: 'Pending',
      raisedBy: user?.name || 'Employee',
      dateCreated: new Date().toISOString().split('T')[0]
    };

    setOrders([added, ...orders]);
    setIsRequestModalOpen(false);
    setNewRequest({ assetTag: '', assetName: '', issue: '', priority: 'Medium' });
  };

  const handleApprove = (id: string) => {
    setOrders(orders.map(o => {
      if (o.id === id) {
        return { ...o, status: 'Approved' as const };
      }
      return o;
    }));
  };

  const handleReject = (id: string) => {
    setOrders(orders.filter(o => o.id !== id));
  };

  const handleAssignTechnician = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assigningOrder || !technicianName) return;

    setOrders(orders.map(o => {
      if (o.id === assigningOrder.id) {
        return { ...o, status: 'Assigned' as const, technician: technicianName };
      }
      return o;
    }));

    setAssigningOrder(null);
    setTechnicianName('');
  };

  const handleStartWork = (id: string) => {
    setOrders(orders.map(o => {
      if (o.id === id) {
        return { ...o, status: 'In Progress' as const };
      }
      return o;
    }));
  };

  const handleResolve = (id: string) => {
    setOrders(orders.map(o => {
      if (o.id === id) {
        return { ...o, status: 'Resolved' as const };
      }
      return o;
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-2 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-text-primary">Maintenance Work Orders</h1>
          <p className="text-sm text-brand-text-secondary">Route repair logs and handle validation workflow before technicians start work.</p>
        </div>
        <Button onClick={() => setIsRequestModalOpen(true)}>
          <Plus className="w-4 h-4 mr-1.5" /> Raise Request
        </Button>
      </div>

      {/* Workflow Tabs Filter */}
      <div className="border-b border-brand-border flex space-x-6">
        <button
          onClick={() => setActiveFilterTab('All')}
          className={`py-3 text-sm font-semibold border-b-2 transition-all ${
            activeFilterTab === 'All' 
              ? 'border-brand-primary text-brand-primary' 
              : 'border-transparent text-brand-text-secondary hover:text-brand-text-primary'
          }`}
        >
          All Requests
        </button>
        <button
          onClick={() => setActiveFilterTab('Pending')}
          className={`py-3 text-sm font-semibold border-b-2 transition-all ${
            activeFilterTab === 'Pending' 
              ? 'border-brand-primary text-brand-primary' 
              : 'border-transparent text-brand-text-secondary hover:text-brand-text-primary'
          }`}
        >
          Pending Manager Approval
        </button>
        <button
          onClick={() => setActiveFilterTab('Active')}
          className={`py-3 text-sm font-semibold border-b-2 transition-all ${
            activeFilterTab === 'Active' 
              ? 'border-brand-primary text-brand-primary' 
              : 'border-transparent text-brand-text-secondary hover:text-brand-text-primary'
          }`}
        >
          Active Repairs
        </button>
        <button
          onClick={() => setActiveFilterTab('Resolved')}
          className={`py-3 text-sm font-semibold border-b-2 transition-all ${
            activeFilterTab === 'Resolved' 
              ? 'border-brand-primary text-brand-primary' 
              : 'border-transparent text-brand-text-secondary hover:text-brand-text-primary'
          }`}
        >
          Resolved Archives
        </button>
      </div>

      {/* Main Table */}
      <Card>
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-brand-border rounded-enterprise">
            <Wrench className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-brand-text-primary">No Maintenance Orders Found</p>
            <p className="text-xs text-brand-text-secondary">All requests in this category have been processed or resolved.</p>
          </div>
        ) : (
          <TableContainer>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Asset Code</TableHead>
                  <TableHead>Asset Name</TableHead>
                  <TableHead>Reported Issue</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Reported By</TableHead>
                  <TableHead>Technician Assigned</TableHead>
                  <TableHead>Workflow Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-semibold text-brand-primary">{o.id}</TableCell>
                    <TableCell className="font-medium">{o.assetTag}</TableCell>
                    <TableCell className="font-semibold text-brand-text-primary">{o.assetName}</TableCell>
                    <TableCell className="text-brand-text-secondary max-w-xs truncate" title={o.issue}>{o.issue}</TableCell>
                    <TableCell>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                        o.priority === 'High' ? 'bg-red-50 text-red-700 border-red-100' :
                        o.priority === 'Medium' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                        'bg-slate-50 text-slate-700 border-slate-200'
                      }`}>
                        {o.priority}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs">
                        <span className="font-medium text-brand-text-primary">{o.raisedBy}</span>
                        <div className="text-[10px] text-brand-text-secondary">{o.dateCreated}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-brand-text-secondary text-xs">
                      {o.technician || <span className="italic text-slate-400">None Assigned</span>}
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        o.status === 'Resolved' ? 'success' :
                        o.status === 'Pending' ? 'warning' :
                        o.status === 'In Progress' ? 'maintenance' : 'info'
                      }>
                        {o.status === 'Pending' ? 'Awaiting Approval' : o.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      {/* Manager approvals for Pending requests */}
                      {o.status === 'Pending' && (
                        <div className="flex justify-end space-x-1">
                          <Button 
                            variant="primary" 
                            size="sm" 
                            onClick={() => handleApprove(o.id)}
                            className="px-2 py-1 text-xs"
                            disabled={!isManager}
                            title="Approve Order"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </Button>
                          <Button 
                            variant="danger" 
                            size="sm" 
                            onClick={() => handleReject(o.id)}
                            className="px-2 py-1 text-xs"
                            disabled={!isManager}
                            title="Reject Order"
                          >
                            <X className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      )}

                      {/* Manager technician assignment for Approved requests */}
                      {o.status === 'Approved' && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-xs text-brand-primary"
                          onClick={() => setAssigningOrder(o)}
                          disabled={!isManager}
                        >
                          <UserCheck className="w-3.5 h-3.5 mr-1" /> Assign Tech
                        </Button>
                      )}

                      {/* Technician actions */}
                      {o.status === 'Assigned' && (
                        <Button
                          variant="secondary"
                          size="sm"
                          className="text-xs text-brand-maintenance hover:bg-orange-50 border-orange-200"
                          onClick={() => handleStartWork(o.id)}
                        >
                          <Play className="w-3.5 h-3.5 mr-1" /> Start Repair
                        </Button>
                      )}

                      {o.status === 'In Progress' && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-xs text-brand-success hover:bg-emerald-50 border-emerald-200"
                          onClick={() => handleResolve(o.id)}
                        >
                          <CheckCircle className="w-3.5 h-3.5 mr-1" /> Resolve
                        </Button>
                      )}

                      {o.status === 'Resolved' && (
                        <span className="text-xs font-semibold text-brand-success flex items-center justify-end">
                          <Check className="w-4.5 h-4.5 mr-1" /> Closed
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      {/* MODAL 1: Raise Repair Request */}
      <Modal isOpen={isRequestModalOpen} onClose={() => setIsRequestModalOpen(false)} title="Submit Asset Maintenance Order">
        <form onSubmit={handleRaiseRequest} className="space-y-4">
          <Input 
            label="Asset Tag / ID" 
            placeholder="e.g. AF-0114" 
            required
            value={newRequest.assetTag}
            onChange={(e) => setNewRequest({ ...newRequest, assetTag: e.target.value })}
          />
          <Input 
            label="Asset Description" 
            placeholder="e.g. MacBook Pro 16-inch" 
            required
            value={newRequest.assetName}
            onChange={(e) => setNewRequest({ ...newRequest, assetName: e.target.value })}
          />
          <Select 
            label="Priority Level"
            options={[
              { value: 'Low', label: 'Low - Aesthetic or minor bug' },
              { value: 'Medium', label: 'Medium - Operational degradation' },
              { value: 'High', label: 'High - System halt / safety risk' }
            ]}
            value={newRequest.priority}
            onChange={(e) => setNewRequest({ ...newRequest, priority: e.target.value as any })}
          />
          <div className="flex flex-col space-y-1.5 w-full">
            <label className="text-sm font-medium text-brand-text-primary">Describe the Fault/Issue</label>
            <textarea
              placeholder="Provide exact details of the damage or failure..."
              required
              rows={3}
              value={newRequest.issue}
              onChange={(e) => setNewRequest({ ...newRequest, issue: e.target.value })}
              className="flex w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-text-primary transition-colors focus:border-brand-primary focus:ring-1 focus:ring-brand-primary placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <div className="flex justify-end space-x-2 pt-2 border-t border-brand-border">
            <Button variant="secondary" type="button" onClick={() => setIsRequestModalOpen(false)}>Cancel</Button>
            <Button type="submit">Submit Request</Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: Assign Technician */}
      <Modal isOpen={assigningOrder !== null} onClose={() => setAssigningOrder(null)} title="Assign Maintenance Specialist">
        <form onSubmit={handleAssignTechnician} className="space-y-4">
          <div className="bg-slate-50 p-4 rounded-enterprise text-xs space-y-1">
            <div className="font-semibold text-brand-text-primary">Order: {assigningOrder?.id}</div>
            <div className="text-brand-text-secondary">Fault: {assigningOrder?.issue}</div>
          </div>
          <Select 
            label="Select Technician / Team"
            options={[
              { value: '', label: 'Select technician...' },
              { value: 'TechSupport - Kyle Reese', label: 'Kyle Reese (IT & Electronics)' },
              { value: 'LogisticsDepot - Sarah Connor', label: 'Sarah Connor (Fleet Maintenance)' },
              { value: 'Contractor - Miles Dyson', label: 'Miles Dyson (Heavy Machinery)' },
            ]}
            required
            value={technicianName}
            onChange={(e) => setTechnicianName(e.target.value)}
          />
          <div className="flex justify-end space-x-2 pt-2 border-t border-brand-border">
            <Button variant="secondary" type="button" onClick={() => setAssigningOrder(null)}>Cancel</Button>
            <Button type="submit">Assign Technician</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
