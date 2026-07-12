import React, { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Plus, 
  User, 
  Trash2, 
  AlertTriangle,
  CheckCircle2,
  ListFilter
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

interface Booking {
  id: string;
  resourceName: string;
  resourceId: string;
  user: string;
  date: string;
  start: string; // HH:MM format
  end: string;   // HH:MM format
  purpose: string;
  status: 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled';
}

import mockDb from '../data/data.json';

const initialBookings = mockDb.bookings.list as Booking[];
const bookableResources = mockDb.bookings.resources;

import { useLocalStorage } from '../hooks/useLocalStorage';

export const Bookings: React.FC = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useLocalStorage<Booking[]>('assetflow_bookings', initialBookings);
  const [selectedResourceFilter, setSelectedResourceFilter] = useState('All');
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);

  // Form states
  const [newBooking, setNewBooking] = useState({
    resourceId: 'RM-B2',
    date: new Date().toISOString().split('T')[0],
    start: '09:00',
    end: '10:00',
    purpose: ''
  });

  const [bookingConflict, setBookingConflict] = useState<string | null>(null);

  // Filter bookings
  const filteredBookings = bookings.filter(b => 
    selectedResourceFilter === 'All' || b.resourceId === selectedResourceFilter
  );

  // Time overlap validation helper
  const isOverlapping = (
    date1: string, start1: string, end1: string,
    date2: string, start2: string, end2: string
  ) => {
    if (date1 !== date2) return false;
    
    const s1 = parseInt(start1.replace(':', ''));
    const e1 = parseInt(end1.replace(':', ''));
    const s2 = parseInt(start2.replace(':', ''));
    const e2 = parseInt(end2.replace(':', ''));
    
    // Check overlap condition: start1 < end2 && end1 > start2
    return s1 < e2 && e1 > s2;
  };

  // Handle booking form submit
  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingConflict(null);

    const resource = bookableResources.find(r => r.id === newBooking.resourceId);
    if (!resource) return;

    // Check overlap with existing active bookings
    const conflict = bookings.find(b => 
      b.resourceId === newBooking.resourceId &&
      b.status !== 'Cancelled' &&
      isOverlapping(b.date, b.start, b.end, newBooking.date, newBooking.start, newBooking.end)
    );

    if (conflict) {
      setBookingConflict(
        `Schedule Overlap: ${resource.name} is already booked by ${conflict.user} on ${conflict.date} from ${conflict.start} to ${conflict.end} for "${conflict.purpose}".`
      );
      return;
    }

    // Add booking if no conflict
    const added: Booking = {
      id: `BK-${bookings.length + 1001}`,
      resourceName: resource.name,
      resourceId: resource.id,
      user: user?.name || 'Staff Member',
      date: newBooking.date,
      start: newBooking.start,
      end: newBooking.end,
      purpose: newBooking.purpose || 'Department Work',
      status: 'Upcoming'
    };

    setBookings([added, ...bookings]);
    setIsBookModalOpen(false);
    setNewBooking({
      resourceId: 'RM-B2',
      date: new Date().toISOString().split('T')[0],
      start: '09:00',
      end: '10:00',
      purpose: ''
    });
  };

  const handleCancelBooking = (id: string) => {
    setBookings(bookings.map(b => {
      if (b.id === id) {
        return { ...b, status: 'Cancelled' as const };
      }
      return b;
    }));
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-2 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-text-primary">Resource Bookings</h1>
          <p className="text-sm text-brand-text-secondary">Book shared rooms, vehicles, and tools with real-time overlap validation.</p>
        </div>
        <Button onClick={() => setIsBookModalOpen(true)}>
          <Plus className="w-4 h-4 mr-1.5" /> Book Resource
        </Button>
      </div>

      {/* Filter Options & Catalog List */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Resource Selector Sidebar */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Available Shared Catalog</CardTitle>
            <CardDescription className="text-xs">Select filter to view schedule slots</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <button
              onClick={() => setSelectedResourceFilter('All')}
              className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-lg flex items-center justify-between border ${
                selectedResourceFilter === 'All' 
                  ? 'bg-blue-50 text-brand-primary border-blue-200' 
                  : 'bg-white text-brand-text-secondary hover:bg-slate-50 border-brand-border'
              }`}
            >
              <span>All Resources</span>
              <Badge variant="info">{bookings.filter(b => b.status !== 'Cancelled').length}</Badge>
            </button>

            {bookableResources.map(r => (
              <button
                key={r.id}
                onClick={() => setSelectedResourceFilter(r.id)}
                className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-lg flex flex-col space-y-1 border ${
                  selectedResourceFilter === r.id 
                    ? 'bg-blue-50 text-brand-primary border-blue-200' 
                    : 'bg-white text-brand-text-secondary hover:bg-slate-50 border-brand-border'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="truncate">{r.name}</span>
                  <Badge variant="neutral">{r.type}</Badge>
                </div>
                <span className="text-[10px] text-brand-text-secondary font-normal flex items-center">
                  <MapPin className="w-2.5 h-2.5 mr-0.5" /> {r.location}
                </span>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Schedule List Area */}
        <Card className="lg:col-span-3">
          <CardHeader className="pb-3">
            <CardTitle>Time Slot Scheduler</CardTitle>
            <CardDescription>Visual list of reserved ranges. Overlapping bookings will be automatically blocked by the system.</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredBookings.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-brand-border rounded-enterprise">
                <Calendar className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-brand-text-primary">No Scheduled Bookings Found</p>
                <p className="text-xs text-brand-text-secondary">Click the Book Resource button above to create a slot.</p>
              </div>
            ) : (
              <TableContainer>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Booking Code</TableHead>
                      <TableHead>Resource</TableHead>
                      <TableHead>Reserved By</TableHead>
                      <TableHead>Scheduled Date</TableHead>
                      <TableHead>Time Slot</TableHead>
                      <TableHead>Purpose</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBookings.map((b) => (
                      <TableRow key={b.id}>
                        <TableCell className="font-semibold text-brand-primary">{b.id}</TableCell>
                        <TableCell className="font-medium text-brand-text-primary">{b.resourceName}</TableCell>
                        <TableCell className="font-medium">{b.user}</TableCell>
                        <TableCell>{b.date}</TableCell>
                        <TableCell>
                          <span className="font-mono text-xs flex items-center bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                            <Clock className="w-3 h-3 mr-1" /> {b.start} - {b.end}
                          </span>
                        </TableCell>
                        <TableCell className="text-brand-text-secondary max-w-xs truncate">{b.purpose}</TableCell>
                        <TableCell>
                          <Badge 
                            variant={
                              b.status === 'Completed' ? 'success' :
                              b.status === 'Ongoing' ? 'info' :
                              b.status === 'Cancelled' ? 'neutral' : 'reserved'
                            }
                          >
                            {b.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {b.status === 'Upcoming' && (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => handleCancelBooking(b.id)}
                              className="text-brand-danger hover:bg-red-50 p-1"
                              title="Cancel Reservation"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* MODAL: Book Resource */}
      <Modal isOpen={isBookModalOpen} onClose={() => { setIsBookModalOpen(false); setBookingConflict(null); }} title="Reserve Resource Time Slot">
        <form onSubmit={handleCreateBooking} className="space-y-4">
          {bookingConflict && (
            <Alert variant="danger" title="Validation Conflict Error">
              {bookingConflict}
            </Alert>
          )}

          <Select 
            label="Resource Category"
            options={bookableResources.map(r => ({ value: r.id, label: `${r.name} (${r.location})` }))}
            value={newBooking.resourceId}
            onChange={(e) => setNewBooking({ ...newBooking, resourceId: e.target.value })}
          />

          <Input 
            label="Reservation Date" 
            type="date"
            required
            value={newBooking.date}
            onChange={(e) => setNewBooking({ ...newBooking, date: e.target.value })}
          />

          <div className="grid grid-cols-2 gap-4">
            <Select 
              label="Start Time"
              options={[
                { value: '08:00', label: '08:00 AM' },
                { value: '09:00', label: '09:00 AM' },
                { value: '10:00', label: '10:00 AM' },
                { value: '11:00', label: '11:00 AM' },
                { value: '12:00', label: '12:00 PM' },
                { value: '13:00', label: '01:00 PM' },
                { value: '14:00', label: '02:00 PM' },
                { value: '15:00', label: '03:00 PM' },
                { value: '16:00', label: '04:00 PM' },
                { value: '17:00', label: '05:00 PM' },
              ]}
              value={newBooking.start}
              onChange={(e) => setNewBooking({ ...newBooking, start: e.target.value })}
            />
            <Select 
              label="End Time"
              options={[
                { value: '09:00', label: '09:00 AM' },
                { value: '10:00', label: '10:00 AM' },
                { value: '11:00', label: '11:00 AM' },
                { value: '12:00', label: '12:00 PM' },
                { value: '13:00', label: '01:00 PM' },
                { value: '14:00', label: '02:00 PM' },
                { value: '15:00', label: '03:00 PM' },
                { value: '16:00', label: '04:00 PM' },
                { value: '17:00', label: '05:00 PM' },
                { value: '18:00', label: '06:00 PM' },
              ]}
              value={newBooking.end}
              onChange={(e) => setNewBooking({ ...newBooking, end: e.target.value })}
            />
          </div>

          <Input 
            label="Booking Purpose"
            placeholder="e.g. Design review presentation, parts transportation"
            required
            value={newBooking.purpose}
            onChange={(e) => setNewBooking({ ...newBooking, purpose: e.target.value })}
          />

          <div className="flex justify-end space-x-2 pt-2 border-t border-brand-border">
            <Button variant="secondary" type="button" onClick={() => { setIsBookModalOpen(false); setBookingConflict(null); }}>Cancel</Button>
            <Button type="submit">Verify & Lock Slot</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
