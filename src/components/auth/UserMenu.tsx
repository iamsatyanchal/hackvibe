
import React, { useState } from 'react';
import { User, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
//import NotificationBell from '@/components/ui/notification-bell';


const UserMenu: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "Signed out",
        description: "You have been successfully signed out.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to sign out. Please try again.",
        variant: "destructive"
      });
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-2 py-1 rounded-md hover:bg-accent transition-colors"
      >
        <img 
          src={`https://api.dicebear.com/9.x/notionists/svg?seed=${user.user_metadata.name}`} 
          className="w-7 h-7 bg-foreground rounded-full flex items-center justify-center" 
          alt="User avatar"
        />
        <span className="text-sm font-medium text-foreground hidden md:block">
          {user.user_metadata.name}
        </span>
        <ChevronDown className="h-4 w-4 text-muted-foreground" />
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 bg-card border border-border rounded-md shadow-lg z-20" style={{top: '32px'}}>
            <div className="py-1">
              <div className="px-4 py-2 border-b border-border">
                <p className="text-sm font-medium text-foreground">{user.email}</p>
              </div>
              <button
                onClick={handleSignOut}
                className="flex items-center w-full px-4 py-2 text-sm text-foreground hover:bg-accent transition-colors"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default UserMenu;
