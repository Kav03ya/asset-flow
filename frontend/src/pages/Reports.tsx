import React, { useState } from 'react';
import { 
  BarChart3, 
  Download, 
  FileSpreadsheet, 
  FileText, 
  Clock, 
  Calendar,
  AlertTriangle,
  ChevronDown
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Select';
import { TableContainer, Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../components/ui/Table';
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
  AreaChart, 
  Area 
} from 'recharts';
import { useAuth } from '../context/AuthContext';

import mockDb from '../data/data.json';

const {
  usageComparison,
  maintenanceFreq,
  deptAlloc,
  heatmapData,
  hoursLabels,
  nearRetirement
} = mockDb.reports;

export const Reports: React.FC = () => {
  const { user } = useAuth();
  const [exportDropdown, setExportDropdown] = useState(false);

  const handleExport = (type: 'csv' | 'pdf') => {
    setExportDropdown(false);
    alert(`Exporting operational report in ${type.toUpperCase()} format. Download started.`);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-2 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-text-primary">Reports & Analytics</h1>
          <p className="text-sm text-brand-text-secondary">Actionable metrics regarding asset utilization, maintenance logs, and lifespan predictions.</p>
        </div>
        <div className="relative">
          <Button onClick={() => setExportDropdown(!exportDropdown)} className="text-xs">
            <Download className="w-4 h-4 mr-1.5" /> Export Report <ChevronDown className="w-3.5 h-3.5 ml-1" />
          </Button>
          {exportDropdown && (
            <div className="absolute right-0 mt-2 w-40 bg-white border border-brand-border rounded-lg shadow-lg py-1 z-10 text-xs">
              <button 
                onClick={() => handleExport('csv')} 
                className="w-full text-left px-4 py-2 hover:bg-slate-50 flex items-center text-brand-text-primary font-medium"
              >
                <FileSpreadsheet className="w-4 h-4 mr-2 text-emerald-600" /> Export as CSV
              </button>
              <button 
                onClick={() => handleExport('pdf')} 
                className="w-full text-left px-4 py-2 hover:bg-slate-50 flex items-center text-brand-text-primary font-medium"
              >
                <FileText className="w-4 h-4 mr-2 text-red-600" /> Export as PDF
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Grid Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Utilization Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Asset Utilization Hours</CardTitle>
            <CardDescription>Most-used vs. Idle hours during active cycles</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={usageComparison} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ background: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: '8px' }} />
                <Legend verticalAlign="top" height={36} iconType="circle" fontSize={11} />
                <Bar dataKey="UsedHours" name="Active Hours" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="IdleHours" name="Idle Hours" fill="#94A3B8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Chart 2: Maintenance Frequency Area Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Maintenance Incidence Rate</CardTitle>
            <CardDescription>Frequency of repair orders by category (H1 2026)</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={maintenanceFreq} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorElec" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorMach" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F97316" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#F97316" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="month" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ background: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: '8px' }} />
                <Legend verticalAlign="top" height={36} iconType="circle" fontSize={11} />
                <Area type="monotone" dataKey="Electronics" stroke="#2563EB" fillOpacity={1} fill="url(#colorElec)" strokeWidth={2} />
                <Area type="monotone" dataKey="HeavyMachinery" stroke="#F97316" fillOpacity={1} fill="url(#colorMach)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Chart 3: Department-wise allocation Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Department-Wise Resource Weight</CardTitle>
            <CardDescription>Percentage distribution of total acquisition cost share</CardDescription>
          </CardHeader>
          <CardContent className="h-72 flex items-center justify-between">
            <div className="w-1/2 h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={deptAlloc}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {deptAlloc.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 space-y-3 pl-4">
              {deptAlloc.map((item, idx) => (
                <div key={idx} className="flex items-center text-xs">
                  <span className="w-3 h-3 rounded-full mr-2.5 shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-brand-text-secondary truncate flex-1 font-medium">{item.name}</span>
                  <span className="font-bold text-brand-text-primary ml-1">{item.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Chart 4: Heatmap of Booking Slots */}
        <Card>
          <CardHeader>
            <CardTitle>Resource Booking Heatmap</CardTitle>
            <CardDescription>Peak usage windows of meeting rooms & vehicles</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col space-y-4 justify-center h-72">
            {/* Heatmap Grid */}
            <div className="space-y-2">
              <div className="flex text-[10px] font-semibold text-brand-text-secondary">
                <span className="w-8 shrink-0"></span>
                {hoursLabels.map((lbl, idx) => (
                  <span key={idx} className="flex-1 text-center truncate">{lbl.split(':')[0]}h</span>
                ))}
              </div>
              {heatmapData.map((row, idx) => (
                <div key={idx} className="flex items-center text-xs">
                  <span className="w-8 shrink-0 font-semibold text-brand-text-secondary">{row.day}</span>
                  <div className="flex-1 flex space-x-1">
                    {row.hours.map((intensity, hourIdx) => (
                      <div
                        key={hourIdx}
                        className="flex-1 h-8 rounded transition-all hover:scale-105"
                        style={{
                          backgroundColor: '#2563EB',
                          opacity: intensity
                        }}
                        title={`${row.day} at ${hoursLabels[hourIdx]} - Load Density: ${Math.round(intensity * 100)}%`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-end space-x-2 text-[10px] text-brand-text-secondary font-medium">
              <span>Idle (0%)</span>
              <div className="w-2.5 h-2.5 bg-blue-600 opacity-20 rounded" />
              <div className="w-2.5 h-2.5 bg-blue-600 opacity-50 rounded" />
              <div className="w-2.5 h-2.5 bg-blue-600 opacity-80 rounded" />
              <div className="w-2.5 h-2.5 bg-blue-600 opacity-95 rounded" />
              <span>Peak (100%)</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Assets Nearing Retirement Table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center text-brand-danger">
            <AlertTriangle className="w-5 h-5 mr-2 text-brand-danger animate-pulse" /> Nearing Lifespan Retirement
          </CardTitle>
          <CardDescription>Proactive inventory warnings based on estimated hardware depreciation lifecycle.</CardDescription>
        </CardHeader>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Asset Tag</TableHead>
                  <TableHead>Asset Name</TableHead>
                  <TableHead>Acquisition Date</TableHead>
                  <TableHead>Expected Lifespan</TableHead>
                  <TableHead>Current Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {nearRetirement.map((asset) => {
                  const yearsUsed = new Date().getFullYear() - new Date(asset.acqDate).getFullYear();
                  
                  return (
                    <TableRow key={asset.tag}>
                      <TableCell className="font-semibold text-brand-primary">{asset.tag}</TableCell>
                      <TableCell className="font-semibold text-brand-text-primary">{asset.name}</TableCell>
                      <TableCell>{asset.acqDate}</TableCell>
                      <TableCell>
                        <span className="text-xs font-medium">
                          {yearsUsed} / {asset.lifespanYears} years elapsed
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={asset.status.toLowerCase() as any}>
                          {asset.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-xs text-brand-primary hover:bg-blue-50"
                          onClick={() => alert(`Depreciation ledger generated for ${asset.tag}. Scheduled for disposal inspection.`)}
                        >
                          Lifecycle Audit
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </div>
  );
};
