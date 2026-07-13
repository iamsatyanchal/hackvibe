
import React, { useState } from 'react';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  format,
  isSameMonth,
  isToday,
  addMonths,
  subMonths,
  isPast,
  isFuture,
  parse,
} from 'date-fns';
import NotificationBell from '../components/ui/notification-bell';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import DashboardLayout from '@/components/layout/DashboardLayout';
import EventListDialog from '@/components/calendar/EventListDialog';
import MonthNavigator from '@/components/calendar/MonthNavigator';
import UserMenu from '../components/auth/UserMenu';
import ProtectedRoute from '../components/auth/ProtectedRoute';

const EventCalendar = () => {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showEventDialog, setShowEventDialog] = useState(false);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const calendar = [];
  let day = startDate;
  while (day <= endDate) {
    calendar.push(day);
    day = addDays(day, 1);
  }

  const { data: customEvents = [], refetch } = useQuery({
    queryKey: ['custom-events', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const data = await apiRequest<any[]>('/custom-events');
      return data || [];
    },
    enabled: !!user,
  });

  const { data: hackathonEvents = [] } = useQuery({
    queryKey: ['hackathon-registrations', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const registrations = await apiRequest<Array<{ hackathon_id: string }>>('/registrations');
      if (!registrations || registrations.length === 0) return [];

      // Extract hackathon IDs
      const hackathonIds = registrations.map(reg => reg.hackathon_id);

      const hackathons = await apiRequest<any[]>(`/hackathons?ids=${encodeURIComponent(hackathonIds.join(','))}`);
      
      const events = [];
      
      // Transform to match our event structure
      hackathons?.forEach(hackathon => {
        // Add main hackathon end date event
        events.push({
          id: hackathon.id,
          title: hackathon.name,
          date: format(new Date(hackathon.end_date), 'yyyy-MM-dd'),
          description: `Hackathon ends on ${format(new Date(hackathon.end_date), 'PPP')}`,
          type: 'hackathon',
          status: hackathon.status,
          originalEndDate: hackathon.end_date
        });

        // Add schedule events if available
        if (hackathon.schedule && Array.isArray(hackathon.schedule)) {
          hackathon.schedule.forEach((scheduleItem: any, index) => {
            try {
              // Parse different date formats
              let scheduleDate;
              const dateStr = scheduleItem.date;
              
              // Try different date formats
              const formats = [
                'MMM dd, yyyy',    // Dec 15, 2024
                'MMM d, yyyy',     // Dec 5, 2024
                'MMMM dd, yyyy',   // December 15, 2024
                'MMMM d, yyyy',    // December 5, 2024
                'yyyy-MM-dd',      // 2024-12-15
                'dd/MM/yyyy',      // 15/12/2024
                'MM/dd/yyyy'       // 12/15/2024
              ];

              for (const fmt of formats) {
                try {
                  scheduleDate = parse(dateStr, fmt, new Date());
                  if (!isNaN(scheduleDate.getTime())) {
                    break;
                  }
                } catch (e) {
                  continue;
                }
              }

              if (scheduleDate && !isNaN(scheduleDate.getTime())) {
                events.push({
                  id: `${hackathon.id}-schedule-${index}`,
                  title: `${scheduleItem.title} (${scheduleItem.time})`,
                  date: format(scheduleDate, 'yyyy-MM-dd'),
                  description: `${scheduleItem.description} - ${hackathon.name}`,
                  type: 'schedule',
                  scheduleType: scheduleItem.type,
                  time: scheduleItem.time,
                  hackathonName: hackathon.name
                });
              }
            } catch (error) {
              console.error('Error parsing schedule date:', scheduleItem.date, error);
            }
          });
        }
      });
      
      return events;
    },
    enabled: !!user,
  });

  // Combine custom events and hackathon events
  const allEvents = [...customEvents, ...hackathonEvents];

  const eventsMap = allEvents.reduce((acc, event) => {
    const dateKey = format(new Date(event.date), 'yyyy-MM-dd');
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(event);
    return acc;
  }, {});

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => direction === 'prev' ? subMonths(prev, 1) : addMonths(prev, 1));
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setShowEventDialog(true);
  };

  const getSelectedDateEvents = () => {
    if (!selectedDate) return [];
    const dateKey = format(selectedDate, 'yyyy-MM-dd');
    return eventsMap[dateKey] || [];
  };

  const getEventColor = (event) => {
    if (event.type === 'hackathon') {
      const endDate = new Date(event.originalEndDate);
      const now = new Date();
      
      if (event.status === 'completed' || isPast(endDate)) {
        return 'bg-gray-600 text-white'; // Completed
      } else if (event.status === 'active' || (isFuture(endDate) && event.status !== 'upcoming')) {
        return 'bg-green-600 text-white'; // Active
      } else {
        return 'bg-blue-600 text-white'; // Upcoming
      }
    } else if (event.type === 'schedule') {
      // Different colors for different schedule types
      switch (event.scheduleType) {
        case 'registration':
          return 'bg-purple-500 text-white';
        case 'workshop':
          return 'bg-orange-500 text-white';
        case 'presentation':
          return 'bg-red-500 text-white';
        case 'judging':
          return 'bg-yellow-600 text-white';
        case 'announcement':
          return 'bg-cyan-500 text-white';
        default:
          return 'bg-indigo-500 text-white';
      }
    }
    return 'bg-[#ffe4c4] text-[#000000]'; // Custom events
  };

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <ProtectedRoute>
    <DashboardLayout>
       <div className="space-x-2 flex fixed top-[0.5rem] right-6 z-[50]">
          <NotificationBell />
          <UserMenu />
        </div>
      <div className="-m-8 p-0 h-[91.8314159vh] flex flex-col bg-background text-foreground overflow-hidden">
        {/* Calendar Grid - Full Height */}
        <div className="flex-1 flex flex-col">
          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-px bg-border border-b">
            {weekdays.map((day) => (
              <div 
                key={day} 
                className="bg-background p-3 text-center text-sm font-medium text-muted-foreground"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days - Flexible Height */}
          <div className="grid grid-cols-7 gap-px bg-border flex-1">
            {calendar.map((dayObj, idx) => {
              const dateKey = format(dayObj, 'yyyy-MM-dd');
              const inMonth = isSameMonth(dayObj, currentDate);
              const isTodayDate = isToday(dayObj);
              const dayEvents = eventsMap[dateKey] || [];

              return (
                <div
                  key={idx}
                  className={`
                    p-2 hover:bg-muted/50 cursor-pointer transition-colors flex flex-col
                    ${!inMonth ? 'text-muted-foreground' : ''}
                    ${isTodayDate ? 'bg-accent/20 border' : 'bg-background border border-transparent'}
                  `}
                  onClick={() => handleDateClick(dayObj)}
                >
                  <div className={`
                    text-sm font-medium mb-2 w-6 h-6 flex items-center justify-center
                    ${isTodayDate ? 'bg-primary text-primary-foreground rounded-full' : ''}
                  `}>
                    {format(dayObj, 'd')}
                  </div>
                  
                  <div className="space-y-1 flex-1">
                    {dayEvents.slice(0, 3).map((event, i) => (
                      <div
                        key={i}
                        className={`text-xs px-2 py-1 rounded truncate ${getEventColor(event)}`}
                        title={`${event.title} - ${event.description}`}
                      >
                        {event.type === 'schedule' && event.time && (
                          <span className="font-medium">{event.time} </span>
                        )}
                        {event.title}
                      </div>
                    ))}
                    {dayEvents.length > 3 && (
                      <div className="text-xs text-muted-foreground px-2">
                        +{dayEvents.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Month Navigator - Fixed Position */}
        <MonthNavigator 
          currentDate={currentDate}
          onNavigate={navigateMonth}
        />

        {/* Event Dialog */}
        <EventListDialog
          open={showEventDialog}
          onOpenChange={setShowEventDialog}
          selectedDate={selectedDate}
          events={getSelectedDateEvents()}
          onEventAdded={refetch}
        />
      </div>
    </DashboardLayout>
   </ProtectedRoute>
  );
};

export default EventCalendar;
