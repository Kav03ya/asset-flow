import React, { useState } from 'react';
import { 
  Package, 
  Search, 
  Filter, 
  Plus, 
  UserCheck, 
  ArrowLeftRight, 
  RotateCcw, 
  History, 
  AlertTriangle,
  Info,
  Calendar,
  CheckCircle2,
  FileCheck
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

// Mock Assets Data
interface Asset {
  tag: string;
  name: string;
  category: string;
  serial: string;
  acqDate: string;
  cost: number;
  condition: 'New' | 'Good' | 'Fair' | 'Poor';
  location: string;
  status: 'Available' | 'Allocated' | 'Reserved' | 'Under Maintenance' | 'Lost' | 'Disposed';
  currentHolder?: string;
  expectedReturn?: string;
  isBookable: boolean;
  history: Array<{ date: string; action: string; user: string; notes?: string }>;
}

import mockDb from '../data/data.json';

const initialAssets = mockDb.assets as Asset[];

import { useLocalStorage } from '../hooks/useLocalStorage';

export const Assets: React.FC = () => {
  const { user } = useAuth();
  const [assets, setAssets] = useLocalStorage<Asset[]>('assetflow_assets', initialAssets);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  // Modals state
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isAllocateOpen, setIsAllocateOpen] = useState(false);
  const [isReturnOpen, setIsReturnOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Focus asset
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);

  // Form states
  const [newAsset, setNewAsset] = useState({
    name: '',
    category: 'Electronics',
    serial: '',
    cost: '',
    condition: 'New' as 'New' | 'Good' | 'Fair' | 'Poor',
    location: '',
    isBookable: false
  });

  const [allocationForm, setAllocationForm] = useState({
    holder: '',
    expectedReturn: '',
  });

  const [returnForm, setReturnForm] = useState({
    condition: 'Good' as 'New' | 'Good' | 'Fair' | 'Poor',
    notes: ''
  });

  // Conflict notice
  const [conflictNotice, setConflictNotice] = useState<string | null>(null);

  // Search filter matching
  const filteredAssets = assets.filter(asset => {
    const matchesSearch = 
      asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.serial.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (asset.currentHolder && asset.currentHolder.toLowerCase().includes(searchQuery.toLowerCase()));
      
    const matchesCategory = filterCategory === 'All' || asset.category === filterCategory;
    const matchesStatus = filterStatus === 'All' || asset.status === filterStatus;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Create new asset
  const handleRegisterAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAsset.name || !newAsset.serial) return;
    
    const tagNum = assets.length + 101;
    const added: Asset = {
      tag: `AF-0${tagNum}`,
      name: newAsset.name,
      category: newAsset.category,
      serial: newAsset.serial,
      acqDate: new Date().toISOString().split('T')[0],
      cost: Number(newAsset.cost) || 0,
      condition: newAsset.condition,
      location: newAsset.location || 'HQ Office',
      status: 'Available',
      isBookable: newAsset.isBookable,
      history: [
        { date: new Date().toISOString().split('T')[0], action: 'Asset Registered', user: user?.name || 'Admin', notes: 'Initial intake' }
      ]
    };

    setAssets([added, ...assets]);
    setNewAsset({
      name: '',
      category: 'Electronics',
      serial: '',
      cost: '',
      condition: 'New',
      location: '',
      isBookable: false
    });
    setIsRegisterOpen(false);
  };

  // Allocation Handler
  const handleAllocate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset) return;

    // Check conflict rules: If already allocated
    if (selectedAsset.status === 'Allocated') {
      setConflictNotice(
        `Conflict: Asset ${selectedAsset.tag} is currently held by ${selectedAsset.currentHolder}. Double allocation is blocked by AssetFlow compliance policies.`
      );
      return;
    }

    // Allocate available asset
    const updated = assets.map(a => {
      if (a.tag === selectedAsset.tag) {
        return {
          ...a,
          status: 'Allocated' as const,
          currentHolder: allocationForm.holder,
          expectedReturn: allocationForm.expectedReturn || undefined,
          history: [
            ...a.history,
            { 
              date: new Date().toISOString().split('T')[0], 
              action: 'Allocated', 
              user: allocationForm.holder, 
              notes: `Assigned expected return: ${allocationForm.expectedReturn || 'None'}`
            }
          ]
        };
      }
      return a;
    });

    setAssets(updated);
    setIsAllocateOpen(false);
    setSelectedAsset(null);
    setAllocationForm({ holder: '', expectedReturn: '' });
    setConflictNotice(null);
  };

  // Submit transfer request (conflict mitigation)
  const handleTransferRequest = () => {
    if (!selectedAsset || !user) return;
    
    // Perform transfer update in mock logs
    const updated = assets.map(a => {
      if (a.tag === selectedAsset.tag) {
        return {
          ...a,
          history: [
            ...a.history,
            {
              date: new Date().toISOString().split('T')[0],
              action: 'Transfer Requested',
              user: allocationForm.holder || user.name,
              notes: `Transfer request submitted from current holder: ${a.currentHolder}`
            }
          ]
        };
      }
      return a;
    });

    setAssets(updated);
    setIsAllocateOpen(false);
    setSelectedAsset(null);
    setAllocationForm({ holder: '', expectedReturn: '' });
    setConflictNotice(null);
    alert('Transfer Request submitted successfully. Department Manager notified.');
  };

  // Return Handler
  const handleReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset) return;

    const updated = assets.map(a => {
      if (a.tag === selectedAsset.tag) {
        return {
          ...a,
          status: 'Available' as const,
          currentHolder: undefined,
          expectedReturn: undefined,
          condition: returnForm.condition,
          history: [
            ...a.history,
            { 
              date: new Date().toISOString().split('T')[0], 
              action: 'Returned', 
              user: user?.name || 'Staff', 
              notes: `Condition upon return: ${returnForm.condition}. Check-in note: ${returnForm.notes || 'None'}`
            }
          ]
        };
      }
      return a;
    });

    setAssets(updated);
    setIsReturnOpen(false);
    setSelectedAsset(null);
    setReturnForm({ condition: 'Good', notes: '' });
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-2 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-text-primary">Asset Catalog</h1>
          <p className="text-sm text-brand-text-secondary">Audit lifecycle tracking, asset logs, and allocations conflict handling.</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={() => setIsRegisterOpen(true)} disabled={user?.role === 'Employee'}>
            <Plus className="w-4 h-4 mr-1.5" /> Register Asset
          </Button>
        </div>
      </div>

      {/* Filter panel card */}
      <Card className="py-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by tag, name, holder..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 bg-slate-50 border border-brand-border rounded-lg pl-10 pr-4 text-sm focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
            />
          </div>

          <Select
            options={[
              { value: 'All', label: 'All Categories' },
              { value: 'Electronics', label: 'Electronics' },
              { value: 'Furniture', label: 'Furniture' },
              { value: 'Vehicles', label: 'Vehicles' },
              { value: 'Machinery', label: 'Machinery' }
            ]}
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          />

          <Select
            options={[
              { value: 'All', label: 'All Lifecycle Statuses' },
              { value: 'Available', label: 'Available' },
              { value: 'Allocated', label: 'Allocated' },
              { value: 'Reserved', label: 'Reserved' },
              { value: 'Under Maintenance', label: 'Under Maintenance' },
              { value: 'Lost', label: 'Lost' }
            ]}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          />

          <div className="text-xs text-brand-text-secondary text-right pr-2">
            Showing **{filteredAssets.length}** of **{assets.length}** registered assets.
          </div>
        </div>
      </Card>

      {/* Main Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Asset Tag</TableHead>
                <TableHead>Asset Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Condition</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Current Holder</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAssets.map((asset) => {
                // Identify overdue returns
                const isOverdue = asset.expectedReturn && new Date(asset.expectedReturn) < new Date();
                
                return (
                  <TableRow key={asset.tag}>
                    <TableCell className="font-semibold text-brand-primary">{asset.tag}</TableCell>
                    <TableCell>
                      <div className="font-medium text-brand-text-primary">{asset.name}</div>
                      <div className="text-xs text-brand-text-secondary">S/N: {asset.serial}</div>
                    </TableCell>
                    <TableCell>{asset.category}</TableCell>
                    <TableCell>
                      <span className={`text-xs font-semibold ${
                        asset.condition === 'New' || asset.condition === 'Good' ? 'text-emerald-600' : 'text-amber-600'
                      }`}>{asset.condition}</span>
                    </TableCell>
                    <TableCell className="text-brand-text-secondary">{asset.location}</TableCell>
                    <TableCell>
                      <Badge variant={asset.status.toLowerCase() as any}>
                        {asset.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {asset.currentHolder ? (
                        <div className="flex flex-col">
                          <span className="font-medium">{asset.currentHolder}</span>
                          {asset.expectedReturn && (
                            <span className={`text-[10px] flex items-center ${isOverdue ? 'text-brand-danger font-semibold' : 'text-brand-text-secondary'}`}>
                              <Calendar className="w-3 h-3 mr-0.5" /> 
                              Due: {asset.expectedReturn} {isOverdue && '(Overdue)'}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-brand-text-secondary">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button
                        variant="outline"
                        size="sm"
                        className="px-2 py-1 text-xs"
                        onClick={() => { setSelectedAsset(asset); setIsHistoryOpen(true); }}
                      >
                        <History className="w-3.5 h-3.5" />
                      </Button>
                      
                      {asset.status === 'Available' && (
                        <Button
                          variant="primary"
                          size="sm"
                          className="text-xs"
                          onClick={() => { setSelectedAsset(asset); setIsAllocateOpen(true); }}
                          disabled={user?.role === 'Employee'}
                        >
                          <UserCheck className="w-3.5 h-3.5 mr-1" /> Allocate
                        </Button>
                      )}

                      {asset.status === 'Allocated' && (
                        <>
                          <Button
                            variant="secondary"
                            size="sm"
                            className="text-xs text-brand-primary"
                            onClick={() => { setSelectedAsset(asset); setIsAllocateOpen(true); }}
                            disabled={user?.role === 'Employee'}
                          >
                            <ArrowLeftRight className="w-3.5 h-3.5 mr-1" /> Transfer
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs text-brand-success hover:bg-emerald-50 border-emerald-200"
                            onClick={() => { setSelectedAsset(asset); setIsReturnOpen(true); }}
                            disabled={user?.role === 'Employee'}
                          >
                            <RotateCcw className="w-3.5 h-3.5 mr-1" /> Check-in
                          </Button>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* MODAL 1: Register Asset */}
      <Modal isOpen={isRegisterOpen} onClose={() => setIsRegisterOpen(false)} title="Register Physical Asset">
        <form onSubmit={handleRegisterAsset} className="space-y-4">
          <Input 
            label="Asset Description/Name" 
            placeholder="e.g. Dell Latitude 5440 Laptop" 
            required
            value={newAsset.name}
            onChange={(e) => setNewAsset({...newAsset, name: e.target.value})}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select 
              label="Category"
              options={[
                { value: 'Electronics', label: 'Electronics' },
                { value: 'Furniture', label: 'Furniture' },
                { value: 'Vehicles', label: 'Vehicles' },
                { value: 'Machinery', label: 'Machinery' }
              ]}
              value={newAsset.category}
              onChange={(e) => setNewAsset({...newAsset, category: e.target.value})}
            />
            <Input 
              label="Serial Number (S/N)" 
              placeholder="e.g. S4920A91" 
              required
              value={newAsset.serial}
              onChange={(e) => setNewAsset({...newAsset, serial: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Acquisition Cost ($)" 
              placeholder="e.g. 1200" 
              type="number"
              value={newAsset.cost}
              onChange={(e) => setNewAsset({...newAsset, cost: e.target.value})}
            />
            <Select 
              label="Initial Condition"
              options={[
                { value: 'New', label: 'New' },
                { value: 'Good', label: 'Good' },
                { value: 'Fair', label: 'Fair' },
                { value: 'Poor', label: 'Poor' }
              ]}
              value={newAsset.condition}
              onChange={(e) => setNewAsset({...newAsset, condition: e.target.value as any})}
            />
          </div>
          <Input 
            label="Location Depot" 
            placeholder="e.g. Warehouse A, HQ Office 3rd Floor" 
            value={newAsset.location}
            onChange={(e) => setNewAsset({...newAsset, location: e.target.value})}
          />
          <div className="flex items-center space-x-2 pt-2">
            <input 
              type="checkbox" 
              id="isBookable" 
              checked={newAsset.isBookable}
              onChange={(e) => setNewAsset({...newAsset, isBookable: e.target.checked})}
              className="rounded border-brand-border text-brand-primary focus:ring-brand-primary"
            />
            <label htmlFor="isBookable" className="text-sm font-medium text-brand-text-primary">Mark as shared bookable resource</label>
          </div>
          <div className="flex justify-end space-x-2 pt-2 border-t border-brand-border">
            <Button variant="secondary" onClick={() => setIsRegisterOpen(false)}>Cancel</Button>
            <Button type="submit">Complete Registration</Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: Allocation & Transfer Conflict */}
      <Modal 
        isOpen={isAllocateOpen} 
        onClose={() => { setIsAllocateOpen(false); setConflictNotice(null); setSelectedAsset(null); }} 
        title={selectedAsset?.status === 'Allocated' ? 'Submit Transfer Order' : 'Allocate Asset to Staff'}
      >
        <form onSubmit={handleAllocate} className="space-y-4">
          {conflictNotice ? (
            <div className="space-y-4">
              <Alert variant="danger" title="Allocation Conflict Detected">
                {conflictNotice}
              </Alert>
              <div className="bg-slate-50 border border-brand-border p-4 rounded-enterprise flex items-start space-x-3 text-xs text-brand-text-secondary">
                <Info className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-brand-text-primary mb-1">Transfer Request Workflow</p>
                  By proceeding, a **Transfer Order** will be logged. Once approved by the department manager or an Asset Manager, the asset holder registration updates automatically from **{selectedAsset?.currentHolder}** to the new assignee.
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-2 border-t border-brand-border">
                <Button variant="secondary" onClick={() => { setIsAllocateOpen(false); setConflictNotice(null); }}>Cancel</Button>
                <Button type="button" variant="primary" onClick={handleTransferRequest}>
                  Submit Transfer Request
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="bg-blue-50 border border-blue-100 p-4 rounded-enterprise text-xs space-y-1">
                <div className="font-semibold text-brand-text-primary">Allocating: {selectedAsset?.name} ({selectedAsset?.tag})</div>
                <div className="text-brand-text-secondary">Current Location: {selectedAsset?.location}</div>
              </div>
              <Select 
                label="Assignee Employee"
                options={[
                  { value: '', label: 'Select Employee...' },
                  { value: 'John Connor', label: 'John Connor (Engineering)' },
                  { value: 'Robert Patrick', label: 'Robert Patrick (Operations)' },
                  { value: 'Priya Sharma', label: 'Priya Sharma (Engineering)' },
                  { value: 'Marcus Wright', label: 'Marcus Wright (HR)' }
                ]}
                required
                value={allocationForm.holder}
                onChange={(e) => setAllocationForm({...allocationForm, holder: e.target.value})}
              />
              <Input 
                label="Expected Return Date" 
                type="date"
                value={allocationForm.expectedReturn}
                onChange={(e) => setAllocationForm({...allocationForm, expectedReturn: e.target.value})}
              />
              <div className="flex justify-end space-x-2 pt-2 border-t border-brand-border">
                <Button variant="secondary" onClick={() => { setIsAllocateOpen(false); setSelectedAsset(null); }}>Cancel</Button>
                <Button type="submit">Confirm Allocation</Button>
              </div>
            </>
          )}
        </form>
      </Modal>

      {/* MODAL 3: Check-in Asset */}
      <Modal isOpen={isReturnOpen} onClose={() => { setIsReturnOpen(false); setSelectedAsset(null); }} title="Check-in Asset (Return)">
        <form onSubmit={handleReturn} className="space-y-4">
          <div className="bg-slate-50 p-4 rounded-enterprise text-xs space-y-1">
            <div className="font-semibold text-brand-text-primary">Check-in: {selectedAsset?.name}</div>
            <div className="text-brand-text-secondary">Assignee: {selectedAsset?.currentHolder}</div>
          </div>
          <Select 
            label="Condition Check-in Rating"
            options={[
              { value: 'New', label: 'New' },
              { value: 'Good', label: 'Good' },
              { value: 'Fair', label: 'Fair' },
              { value: 'Poor', label: 'Poor (Requires repair evaluation)' }
            ]}
            value={returnForm.condition}
            onChange={(e) => setReturnForm({...returnForm, condition: e.target.value as any})}
          />
          <Input 
            label="Condition Check-in Notes" 
            placeholder="e.g. Device returned clean, battery health tested..."
            value={returnForm.notes}
            onChange={(e) => setReturnForm({...returnForm, notes: e.target.value})}
          />
          <div className="flex justify-end space-x-2 pt-2 border-t border-brand-border">
            <Button variant="secondary" onClick={() => setIsReturnOpen(false)}>Cancel</Button>
            <Button type="submit" className="bg-brand-success hover:bg-emerald-700">Complete Return Check-in</Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 4: History Logs */}
      <Modal isOpen={isHistoryOpen} onClose={() => { setIsHistoryOpen(false); setSelectedAsset(null); }} title={`Allocation & Maintenance History: ${selectedAsset?.tag}`}>
        <div className="space-y-4">
          <div className="divide-y divide-brand-border max-h-[60vh] overflow-y-auto">
            {selectedAsset?.history.map((log, idx) => (
              <div key={idx} className="py-3 flex items-start justify-between text-xs">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-brand-text-primary">{log.action}</span>
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full">{log.user}</span>
                  </div>
                  {log.notes && <p className="text-brand-text-secondary">{log.notes}</p>}
                </div>
                <span className="text-brand-text-secondary shrink-0 font-medium ml-4">{log.date}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-end pt-2 border-t border-brand-border">
            <Button variant="secondary" onClick={() => setIsHistoryOpen(false)}>Close</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
