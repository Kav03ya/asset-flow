import React, { useState } from 'react';
import { 
  Package, 
  Users, 
  Calendar, 
  Wrench, 
  Clipboard, 
  TrendingUp, 
  AlertCircle, 
  Plus, 
  ArrowRight,
  Clock,
  CheckCircle,
  FileText
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line 
} from 'recharts';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';

import mockDb from '../data/data.json';

const { categoryData, statusData, utilizationTrend, recentActivities } = mockDb.dashboard;

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [activities, setActivities] = useState(recentActivities);

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-2 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-text-primary">Dashboard</h1>
          <p className="text-sm text-brand-text-secondary">Welcome back, {user?.name}. Here is an overview of the organization's assets and resources.</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="info">{user?.role} Mode</Badge>
          <span className="text-xs text-brand-text-secondary">Last synchronized: Just now</span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        {/* KPI 1 */}
        <Card className="p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-brand-text-secondary uppercase">Available</span>
            <div className="bg-emerald-50 text-brand-success p-1.5 rounded-lg border border-emerald-100">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-brand-text-primary">142</h3>
            <p className="text-[10px] text-brand-success font-medium mt-1">Ready for deployment</p>
          </div>
        </Card>

        {/* KPI 2 */}
        <Card className="p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-brand-text-secondary uppercase">Allocated</span>
            <div className="bg-blue-50 text-brand-primary p-1.5 rounded-lg border border-blue-100">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-brand-text-primary">89</h3>
            <p className="text-[10px] text-brand-primary font-medium mt-1">Currently in use</p>
          </div>
        </Card>

        {/* KPI 3 */}
        <Card className="p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-brand-text-secondary uppercase">Maintenance</span>
            <div className="bg-orange-50 text-brand-maintenance p-1.5 rounded-lg border border-orange-100">
              <Wrench className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-brand-text-primary">5</h3>
            <p className="text-[10px] text-brand-maintenance font-medium mt-1">Undergoing repair today</p>
          </div>
        </Card>

        {/* KPI 4 */}
        <Card className="p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-brand-text-secondary uppercase">Returns Due</span>
            <div className="bg-red-50 text-brand-danger p-1.5 rounded-lg border border-red-100">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-brand-text-primary">12</h3>
            <p className="text-[10px] text-brand-danger font-medium mt-1">3 Overdue returns</p>
          </div>
        </Card>

        {/* KPI 5 */}
        <Card className="p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-brand-text-secondary uppercase">Bookings</span>
            <div className="bg-purple-50 text-brand-reserved p-1.5 rounded-lg border border-purple-100">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-brand-text-primary">8</h3>
            <p className="text-[10px] text-brand-reserved font-medium mt-1">Active schedules today</p>
          </div>
        </Card>

        {/* KPI 6 */}
        <Card className="p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-brand-text-secondary uppercase">Pending Actions</span>
            <div className="bg-amber-50 text-brand-warning p-1.5 rounded-lg border border-amber-100">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-brand-text-primary">4</h3>
            <p className="text-[10px] text-brand-warning font-medium mt-1">Requests need approval</p>
          </div>
        </Card>
      </div>

      {/* Middle Section: Recharts Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Asset Count by Category</CardTitle>
            <CardDescription>Total physical inventory items registered</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: '8px' }}
                  labelStyle={{ fontWeight: 'bold', color: '#1E293B' }}
                />
                <Bar dataKey="count" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Chart 2: Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Asset Status Distribution</CardTitle>
            <CardDescription>Real-time availability of items in scope</CardDescription>
          </CardHeader>
          <CardContent className="h-64 flex items-center justify-between">
            <div className="w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ background: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: '8px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 space-y-1.5 pl-4">
              {statusData.map((item, idx) => (
                <div key={idx} className="flex items-center text-xs">
                  <span className="w-2.5 h-2.5 rounded-full mr-2 shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-brand-text-secondary truncate flex-1">{item.name}</span>
                  <span className="font-semibold text-brand-text-primary ml-1">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Chart 3: Line Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Asset Utilization Trends</CardTitle>
            <CardDescription>Operational assets vs maintenance logs (H1 2026)</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={utilizationTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="month" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ background: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: '8px' }}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" fontSize={11} />
                <Line type="monotone" dataKey="Active" stroke="#2563EB" strokeWidth={2} activeDot={{ r: 6 }} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="Maintenance" stroke="#F97316" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Layout: Recent Activities & Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle>Recent Activity Logs</CardTitle>
              <CardDescription>Audit ledger of resource modifications and logs</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="text-xs text-brand-primary font-semibold flex items-center hover:bg-blue-50">
              View Audit Trails <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-brand-border">
              {activities.map((act) => (
                <div key={act.id} className="py-3 flex items-start space-x-3 text-sm">
                  <div className={`p-1.5 rounded-full mt-0.5 border ${
                    act.type === 'success' ? 'bg-emerald-50 text-brand-success border-emerald-100' :
                    act.type === 'warning' ? 'bg-orange-50 text-brand-maintenance border-orange-100' :
                    act.type === 'danger' ? 'bg-red-50 text-brand-danger border-red-100' :
                    'bg-slate-50 text-slate-500 border-slate-100'
                  }`}>
                    {act.type === 'success' ? <CheckCircle className="w-3.5 h-3.5" /> :
                     act.type === 'warning' ? <Wrench className="w-3.5 h-3.5" /> :
                     act.type === 'danger' ? <AlertCircle className="w-3.5 h-3.5" /> :
                     <FileText className="w-3.5 h-3.5" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-brand-text-primary">{act.action}</span>
                      <span className="text-xs text-brand-text-secondary">{act.time}</span>
                    </div>
                    <p className="text-xs text-brand-text-secondary mt-0.5">{act.details}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Administrative Tools</CardTitle>
            <CardDescription>Common ERP operations based on role</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button 
              className="w-full justify-start text-left font-medium py-2.5" 
              variant="outline"
              disabled={user?.role === 'Employee'}
            >
              <Plus className="w-4 h-4 mr-2 text-brand-primary" />
              Register New Asset
            </Button>
            <Button className="w-full justify-start text-left font-medium py-2.5" variant="outline">
              <Calendar className="w-4 h-4 mr-2 text-brand-reserved" />
              Book Shared Resource
            </Button>
            <Button className="w-full justify-start text-left font-medium py-2.5" variant="outline">
              <Wrench className="w-4 h-4 mr-2 text-brand-maintenance" />
              Raise Maintenance Order
            </Button>
            <Button 
              className="w-full justify-start text-left font-medium py-2.5" 
              variant="outline"
              disabled={user?.role !== 'Admin'}
            >
              <Users className="w-4 h-4 mr-2 text-slate-500" />
              Promote Directory Staff
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
