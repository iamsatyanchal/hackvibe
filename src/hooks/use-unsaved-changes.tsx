import React, { useEffect, useCallback, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface UseUnsavedChangesProps {
  hasUnsavedIdeas: boolean;
  hasBookmarkedAny: boolean;
  onNavigateAway?: () => void;
}

export const useUnsavedChanges = ({ 
  hasUnsavedIdeas, 
  hasBookmarkedAny, 
  onNavigateAway 
}: UseUnsavedChangesProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showDialog, setShowDialog] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null);

  // Check if navigation should be blocked
  const shouldBlockNavigation = useCallback(() => {
    const shouldBlock = hasUnsavedIdeas && !hasBookmarkedAny;
    console.log('🔒 shouldBlockNavigation:', shouldBlock, { 
      hasUnsavedIdeas, 
      hasBookmarkedAny,
      currentPath: location.pathname 
    });
    return shouldBlock;
  }, [hasUnsavedIdeas, hasBookmarkedAny, location.pathname]);

  // Show confirmation dialog
  const showConfirmDialog = useCallback((targetPath: string) => {
    console.log('💬 Showing dialog for navigation to:', targetPath);
    setPendingNavigation(targetPath);
    setShowDialog(true);
  }, []);

  // Handle navigation confirmation
  const handleConfirmNavigation = useCallback(() => {
    console.log('✅ Confirming navigation to:', pendingNavigation);
    if (pendingNavigation) {
      setShowDialog(false);
      onNavigateAway?.();
      navigate(pendingNavigation);
      setPendingNavigation(null);
    }
  }, [navigate, onNavigateAway, pendingNavigation]);

  // Handle navigation cancellation
  const handleCancelNavigation = useCallback(() => {
    console.log('❌ Cancelling navigation');
    setPendingNavigation(null);
    setShowDialog(false);
  }, []);

  // Handle dialog close via onOpenChange
  const handleDialogOpenChange = useCallback((open: boolean) => {
    if (!open) {
      handleCancelNavigation();
    }
  }, [handleCancelNavigation]);

  // Handle beforeunload event (browser refresh/close)
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (shouldBlockNavigation()) {
        e.preventDefault();
        e.returnValue = 'You have unsaved project ideas. Are you sure you want to leave?';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [shouldBlockNavigation]);

  // Intercept ALL clicks and check for navigation
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (!shouldBlockNavigation()) {
        return; // Allow navigation if blocking is not needed
      }

      const target = e.target as HTMLElement;
      
      // Check for React Router NavLink specifically
      const navLink = target.closest('a[href], [data-testid="nav-link"]') as HTMLAnchorElement;
      
      if (navLink) {
        const href = navLink.getAttribute('href') || navLink.getAttribute('to') || '';
        
        console.log('� Found navigation element:', {
          element: navLink,
          href,
          currentPath: location.pathname,
          tagName: navLink.tagName,
          className: navLink.className
        });
        
        if (href && href.startsWith('/') && href !== location.pathname) {
          console.log('🚫 BLOCKING navigation from', location.pathname, 'to', href);
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          showConfirmDialog(href);
          return false;
        }
      }

      // Also check for any element with click handler that might navigate
      const clickableElement = target.closest('button, [role="button"], .cursor-pointer');
      if (clickableElement) {
        const text = clickableElement.textContent?.trim() || '';
        // Check if it's a navigation button by text content
        const navKeywords = ['dashboard', 'hackathons', 'calendar', 'projects', 'generate', 'saved', 'resume'];
        if (navKeywords.some(keyword => text.toLowerCase().includes(keyword))) {
          console.log('� Potentially blocking navigation button:', text);
          // You might want to add more specific logic here
        }
      }
    };

    // Use capture phase to intercept early
    document.addEventListener('click', handleClick, true);
    
    return () => {
      document.removeEventListener('click', handleClick, true);
    };
  }, [shouldBlockNavigation, showConfirmDialog, location.pathname]);

  // Dialog component using AlertDialog
  const ConfirmDialog = () => {
    return (
      <AlertDialog open={showDialog} onOpenChange={handleDialogOpenChange}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-3">
              Unsaved Ideas Detected!
            </AlertDialogTitle>
            <AlertDialogDescription>
              You have generated four project ideas but haven't bookmarked any of them yet. 
              Are you sure you want to leave this page? Your ideas will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelNavigation}>
              Stay Here
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmNavigation}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Leave Anyway
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  };

  /* Custom dialog implementation - commented out
  const ConfirmDialog = () => {
    if (!showDialog) return null;

    return (
      <div className="fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
        <div className="fixed left-[50%] top-[50%] z-50 grid w-full max-w-[26rem] translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg">
          <div className="space-y-4">
            <div>
              <div className="flex flex-col space-y-2 text-center sm:text-left">
                <h3 className="text-lg font-semibold text-foreground">
                  Unsaved Ideas Detected!
                </h3>
                <p className="text-sm text-muted-foreground">
                  You have generated project ideas but haven't bookmarked any of them yet. 
                  Are you sure you want to leave this page? Your ideas will be lost.
                </p>
              </div>
            </div>
            
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2">
              <button
                onClick={handleCancelNavigation}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 mt-2 sm:mt-0"
              >
                Stay Here
              </button>
              <button
                onClick={handleConfirmNavigation}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 h-10 px-4 py-2 bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Leave Anyway
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };
  */

  return {
    showConfirmDialog,
    shouldBlockNavigation,
    ConfirmDialog,
    handleConfirmNavigation,
    handleCancelNavigation,
    handleDialogOpenChange,
  };
};
