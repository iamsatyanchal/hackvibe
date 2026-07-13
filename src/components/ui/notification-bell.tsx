
import React from 'react';
import { Bell, Inbox, Mailbox } from 'lucide-react';
import { Button } from './button';
import { Popover, PopoverContent, PopoverTrigger } from './popover';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { apiRequest } from '@/lib/api';
import { Badge } from './badge';
import { ScrollArea } from './scroll-area';
import { Notification } from '@/types/notifications';
import Notif from './notif.svg?react';

const NotificationBell = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const data = await apiRequest<Notification[]>('/notifications?limit=10');
      return data as Notification[];
    },
    enabled: !!user,
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      await apiRequest(`/notifications/${notificationId}/read`, {
        method: 'PATCH',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] });
    },
  });

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.is_read) {
      markAsReadMutation.mutate(notification.id);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return date.toLocaleDateString();
  };

  if (!user) return null;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-9 w-9 border" style={{borderRadius: '9999px'}}>
          <Bell className="h-6 w-6" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute h-4 w-4 flex items-center justify-center p-0 text-xs"
              style={{
                top: '-.25rem',
                right: '-.35rem',
                backgroundColor: 'cornflowerblue'
              }}
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
     <PopoverContent className="w-[22rem] p-0" align="end">
        <div className="pl-3 pr-3 p-2 border-b">
          
          <h3 className="font-medium text-foreground">Notifications</h3>
        </div>
        <ScrollArea className="h-[24rem]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">Loading...</div>
          ) : notifications.length === 0 ? (
 
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
              <Notif style={{ width: '200px', marginTop: '35px'}} />
              <span>No notifications</span></div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (   
              <div
  key={notification.id}
  className={`group px-4 py-3 cursor-pointer transition-colors duration-200 hover:bg-muted/40 ${
    !notification.is_read ? 'bg-muted/20' : ''
  }`}
  onClick={() => handleNotificationClick(notification)}
>
  <div className="flex items-start gap-2">
    {!notification.is_read && (
      <div className="w-2 h-2 mt-1 rounded-full bg-blue-500 shrink-0" />
    )}
    <div className="flex-1">
      <div className="flex justify-between items-start">
        <p className="font-medium text-sm text-foreground">{notification.title}</p>
        <p className="text-xs text-muted-foreground ml-2 whitespace-nowrap">
          {formatTime(notification.created_at)}
        </p>
      </div>
      <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
    </div>
  </div>
 </div>
            ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>

      
    </Popover>
  );
};

export default NotificationBell;
