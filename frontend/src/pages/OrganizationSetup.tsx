import React, { useState } from 'react';
import { 
  Building2, 
  FolderTree, 
  Users, 
  Plus, 
  UserPlus, 
  UserCheck,
  Power,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { useAuth, UserRole } from '../context/AuthContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { TableContainer, Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../components/ui/Table';
import { Modal } from '../components/ui/Modal';
import { Alert } from '../components/ui/Alert';

import mockDb from '../data/data.json';

const { departments: initialDepartments, categories: initialCategories, employees: initialEmployees } = mockDb.organization;

import { useLocalStorage } from '../hooks/useLocalStorage';

export const OrganizationSetup: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [activeTab, setActiveTab] = useState<'departments' | 'categories' | 'employees'>('departments');

  // State managers
  const [departments, setDepartments] = useLocalStorage('assetflow_departments', initialDepartments);
  const [categories, setCategories] = useLocalStorage('assetflow_categories', initialCategories);
  const [employees, setEmployees] = useLocalStorage('assetflow_employees', initialEmployees);

  // Modals state
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);

  // New item form states
  const [newDept, setNewDept] = useState({ name: '', head: '', parent: 'None' });
  const [newCat, setNewCat] = useState({ name: '', attributes: '' });

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold tracking-tight text-brand-text-primary">Organization Setup</h1>
          <p className="text-sm text-brand-text-secondary">Master configuration panel for departments, categories, and directories.</p>
        </div>
        <Alert variant="danger" title="Access Denied">
          You do not have the required administrative permissions to access the Organization Setup configuration module. Only users with the **Admin** role can modify departments, asset categories, and assign employee roles. Please switch your role in the top header menu to test.
        </Alert>
      </div>
    );
  }

  // Handlers
  const handleAddDept = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDept.name || !newDept.head) return;
    const added = {
      id: `DP-0${departments.length + 1}`,
      name: newDept.name,
      head: newDept.head,
      parent: newDept.parent,
      status: 'Active',
    };
    setDepartments([...departments, added]);
    setNewDept({ name: '', head: '', parent: 'None' });
    setIsDeptModalOpen(false);
  };

  const handleToggleDeptStatus = (id: string) => {
    setDepartments(departments.map(dept => {
      if (dept.id === id) {
        return { ...dept, status: dept.status === 'Active' ? 'Inactive' : 'Active' };
      }
      return dept;
    }));
  };

  const handleAddCat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCat.name) return;
    const added = {
      id: `CAT-0${categories.length + 1}`,
      name: newCat.name,
      attributes: newCat.attributes || 'None',
      count: 0,
    };
    setCategories([...categories, added]);
    setNewCat({ name: '', attributes: '' });
    setIsCatModalOpen(false);
  };

  const handlePromoteRole = (empId: string, targetRole: UserRole) => {
    setEmployees(employees.map(emp => {
      if (emp.id === empId) {
        return { ...emp, role: targetRole };
      }
      return emp;
    }));
  };

  const handleToggleEmployeeStatus = (empId: string) => {
    setEmployees(employees.map(emp => {
      if (emp.id === empId) {
        return { ...emp, status: emp.status === 'Active' ? 'Inactive' : 'Active' };
      }
      return emp;
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-2 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-text-primary">Organization Setup</h1>
          <p className="text-sm text-brand-text-secondary">Manage administrative departments, configure asset custom fields, and assign roles.</p>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="border-b border-brand-border flex space-x-6">
        <button
          onClick={() => setActiveTab('departments')}
          className={`flex items-center space-x-2 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'departments' 
              ? 'border-brand-primary text-brand-primary' 
              : 'border-transparent text-brand-text-secondary hover:text-brand-text-primary'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Departments</span>
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`flex items-center space-x-2 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'categories' 
              ? 'border-brand-primary text-brand-primary' 
              : 'border-transparent text-brand-text-secondary hover:text-brand-text-primary'
          }`}
        >
          <FolderTree className="w-4 h-4" />
          <span>Asset Categories</span>
        </button>
        <button
          onClick={() => setActiveTab('employees')}
          className={`flex items-center space-x-2 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'employees' 
              ? 'border-brand-primary text-brand-primary' 
              : 'border-transparent text-brand-text-secondary hover:text-brand-text-primary'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Employee Directory</span>
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'departments' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle>Departments</CardTitle>
              <CardDescription>Setup administrative hubs, assign managers, and specify organization hierarchy.</CardDescription>
            </div>
            <Button size="sm" onClick={() => setIsDeptModalOpen(true)} className="text-xs">
              <Plus className="w-4 h-4 mr-1.5" /> Add Department
            </Button>
          </CardHeader>
          <CardContent>
            <TableContainer>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Dept Code</TableHead>
                    <TableHead>Department Name</TableHead>
                    <TableHead>Department Head</TableHead>
                    <TableHead>Parent Department</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {departments.map((dept) => (
                    <TableRow key={dept.id}>
                      <TableCell className="font-semibold text-brand-primary">{dept.id}</TableCell>
                      <TableCell className="font-medium text-brand-text-primary">{dept.name}</TableCell>
                      <TableCell>{dept.head}</TableCell>
                      <TableCell className="text-brand-text-secondary">{dept.parent}</TableCell>
                      <TableCell>
                        <Badge variant={dept.status === 'Active' ? 'success' : 'neutral'}>
                          {dept.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleToggleDeptStatus(dept.id)}
                          className={`text-xs ${dept.status === 'Active' ? 'text-brand-danger hover:bg-red-50' : 'text-brand-success hover:bg-emerald-50'}`}
                        >
                          <Power className="w-3.5 h-3.5 mr-1" />
                          {dept.status === 'Active' ? 'Deactivate' : 'Activate'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {activeTab === 'categories' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle>Asset Categories</CardTitle>
              <CardDescription>Register asset classifications and define specific tracking parameters.</CardDescription>
            </div>
            <Button size="sm" onClick={() => setIsCatModalOpen(true)} className="text-xs">
              <Plus className="w-4 h-4 mr-1.5" /> Add Category
            </Button>
          </CardHeader>
          <CardContent>
            <TableContainer>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category Code</TableHead>
                    <TableHead>Category Name</TableHead>
                    <TableHead>Custom Specifications Schema</TableHead>
                    <TableHead>Assets Registered</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categories.map((cat) => (
                    <TableRow key={cat.id}>
                      <TableCell className="font-semibold text-brand-primary">{cat.id}</TableCell>
                      <TableCell className="font-medium text-brand-text-primary">{cat.name}</TableCell>
                      <TableCell className="text-brand-text-secondary max-w-xs truncate">{cat.attributes}</TableCell>
                      <TableCell className="font-semibold">{cat.count} items</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {activeTab === 'employees' && (
        <Card>
          <CardHeader>
            <CardTitle>Employee Directory</CardTitle>
            <CardDescription>Promote staff to roles (Asset Manager, Department Head) and audit permissions.</CardDescription>
          </CardHeader>
          <CardContent>
            <TableContainer>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email Address</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>System Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Assign Role</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employees.map((emp) => (
                    <TableRow key={emp.id}>
                      <TableCell className="text-brand-text-secondary">{emp.id}</TableCell>
                      <TableCell className="font-medium text-brand-text-primary">{emp.name}</TableCell>
                      <TableCell>{emp.email}</TableCell>
                      <TableCell>{emp.department}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={
                            emp.role === 'Admin' ? 'danger' :
                            emp.role === 'Asset Manager' ? 'info' :
                            emp.role === 'Department Head' ? 'reserved' : 'neutral'
                          }
                        >
                          {emp.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={emp.status === 'Active' ? 'success' : 'neutral'}>
                          {emp.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-1">
                        <select
                          value={emp.role}
                          onChange={(e) => handlePromoteRole(emp.id, e.target.value as UserRole)}
                          className="bg-white border border-brand-border text-xs rounded-lg py-1 px-2 focus:ring-brand-primary"
                        >
                          <option value="Employee">Employee</option>
                          <option value="Department Head">Dept Head</option>
                          <option value="Asset Manager">Asset Manager</option>
                          <option value="Admin">Admin</option>
                        </select>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleToggleEmployeeStatus(emp.id)}
                          className="text-[10px] text-slate-500 hover:bg-slate-100 px-1.5"
                        >
                          Toggle Active
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Department Modal */}
      <Modal isOpen={isDeptModalOpen} onClose={() => setIsDeptModalOpen(false)} title="Create New Department">
        <form onSubmit={handleAddDept} className="space-y-4">
          <Input 
            label="Department Name" 
            placeholder="e.g. Sales, Quality Control" 
            required 
            value={newDept.name} 
            onChange={(e) => setNewDept({...newDept, name: e.target.value})}
          />
          <Input 
            label="Department Head" 
            placeholder="e.g. Robert Patrick" 
            required 
            value={newDept.head} 
            onChange={(e) => setNewDept({...newDept, head: e.target.value})}
          />
          <Select 
            label="Parent Department"
            options={[
              { value: 'None', label: 'None (Root Level)' },
              { value: 'Operations', label: 'Operations' },
              { value: 'Engineering', label: 'Engineering' }
            ]}
            value={newDept.parent} 
            onChange={(e) => setNewDept({...newDept, parent: e.target.value})}
          />
          <div className="flex justify-end space-x-2 pt-2">
            <Button variant="secondary" onClick={() => setIsDeptModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create Department</Button>
          </div>
        </form>
      </Modal>

      {/* Category Modal */}
      <Modal isOpen={isCatModalOpen} onClose={() => setIsCatModalOpen(false)} title="Add Asset Category">
        <form onSubmit={handleAddCat} className="space-y-4">
          <Input 
            label="Category Name" 
            placeholder="e.g. Heavy Duty Machinery, Laptops" 
            required 
            value={newCat.name} 
            onChange={(e) => setNewCat({...newCat, name: e.target.value})}
          />
          <Input 
            label="Specifications Schema (Comma Separated)" 
            placeholder="e.g. Horsepower, Fuel, Last Maintenance Date" 
            value={newCat.attributes} 
            onChange={(e) => setNewCat({...newCat, attributes: e.target.value})}
            helperText="Custom attributes specific to this asset category."
          />
          <div className="flex justify-end space-x-2 pt-2">
            <Button variant="secondary" onClick={() => setIsCatModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Category</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
