import React, { useState } from 'react';
import { format } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Plus, Calendar, CalendarRange } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { isPast, isFuture } from 'date-fns';
import Calendarwa from './calendar.svg?react'
interface Event {
  id: string;
  title: string;
  description?: string;
  date: string;
  type?: string;
  scheduleType?: string;
  time?: string;
  hackathonName?: string;
  status?: string;
  originalEndDate?: string;
}

interface EventListDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDate: Date | null;
  events: Event[];
  onEventAdded: () => void;
}

const EventListDialog: React.FC<EventListDialogProps> = ({
  open,
  onOpenChange,
  selectedDate,
  events,
  onEventAdded,
}) => {
  const { user } = useAuth();
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleAddEvent = async () => {
    if (!user || !selectedDate || !title) return;
    
    try {
      await apiRequest('/custom-events', {
        method: 'POST',
        body: JSON.stringify({
        title,
        description,
        date: format(selectedDate, 'yyyy-MM-dd'),
      }),
      });
      
      toast({ title: 'Event added successfully!' });
      setTitle('');
      setDescription('');
      setShowAddForm(false);
      onEventAdded();
    } catch {
      toast({ title: 'Error adding event', variant: 'destructive' });
    }
  };

  const handleClose = () => {
    setShowAddForm(false);
    setTitle('');
    setDescription('');
    onOpenChange(false);
  };

  const getEventIndicatorColor = (event: Event) => {
    if (event.type === 'hackathon') {
      const endDate = new Date(event.originalEndDate || event.date);
      const now = new Date();
      
      if (event.status === 'completed' || isPast(endDate)) {
        return 'bg-gray-600'; // Completed
      } else if (event.status === 'active' || (isFuture(endDate) && event.status !== 'upcoming')) {
        return 'bg-green-600'; // Active
      } else {
        return 'bg-blue-600'; // Upcoming
      }
    } else if (event.type === 'schedule') {
      // Different colors for different schedule types
      switch (event.scheduleType) {
        case 'registration':
          return 'bg-purple-500';
        case 'workshop':
          return 'bg-orange-500';
        case 'presentation':
          return 'bg-red-500';
        case 'judging':
          return 'bg-yellow-600';
        case 'announcement':
          return 'bg-cyan-500';
        default:
          return 'bg-indigo-500';
      }
    }
    return 'bg-muted'; // Default for custom events
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-medium flex items-center gap-2 mb-2 font-semibold" style={{ marginLeft: '-3px'}}>
            <CalendarRange className="h-5 w-5" />
            {selectedDate && format(selectedDate, 'PPP')}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* No Events State */}
          {events.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 space-y-4">
              <Calendarwa style={{width: '200px',opacity: '0.9',marginTop: '-65px'}}/>
              <p className="text-muted-foreground text-center" style={{fontSize: 'larger',marginTop: '-1.5rem'}}>Looks like a free day!</p>
            </div>
          )}

          {/* Existing Events */}
          {events.length > 0 && (
            <div className="">
              {events.map((event, index) => (
                <div key={event.id} className="flex gap-x-4">
                  {/* Timeline Icon */}
                  <div className="relative last:after:hidden after:absolute after:top-7 after:bottom-0 after:left-1.5 after:w-px after:bg-muted">
                    <div className={`relative size-4 rounded-full mt-1.5 opacity-50 ml-[-1.5px] ${getEventIndicatorColor(event)}`}></div>
                  </div>

                  {/* Right Content */}
                  <div className="flex-1 pb-4 pt-0.5">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-foreground">{event.title}</h3>
                      {event.scheduleType && (
                        <Badge variant="outline" className="text-xs">{event.scheduleType}</Badge>
                      )}
                      {event.type === 'custom' && (
                        <Badge variant="outline" className="text-xs">Custom</Badge>
                      )}
                    </div>
                    {event.description && (
                      <p className="text-sm text-foreground">{event.description}</p>
                    )}
                    {event.hackathonName && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Hackathon: {event.hackathonName}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add Event Section - Temporarily disabled */}
          {/* 
          {!showAddForm ? (
            <Button 
              onClick={() => setShowAddForm(true)} 
              className="w-full gap-2"
              variant="outline"
            >
              <Plus className="h-4 w-4" />
              Add New Event
            </Button>
          ) : (
            <div className="space-y-3 rounded-lg">
              <h3 className="font-medium text-sm">Add New Event</h3>
              <Input
                placeholder="Event Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <Textarea
                placeholder="Optional Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
              <div className="flex gap-2">
                <Button onClick={handleAddEvent} className="flex-1">
                  Save Event
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowAddForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
          */}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EventListDialog;
