
import React from 'react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface MonthNavigatorProps {
  currentDate: Date;
  onNavigate: (direction: 'prev' | 'next') => void;
}

const MonthNavigator: React.FC<MonthNavigatorProps> = ({ currentDate, onNavigate }) => {
  return (
    <div className="fixed bottom-6 right-6 z-50">
      <div className="bg-background/95 backdrop-blur-sm border border-border rounded-full shadow-lg px-1 py-1 flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onNavigate('prev')}
          className="h-8 w-8 rounded-full p-0"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        
        <div className="px-3 py-1 text-sm font-medium min-w-20 text-center">
          {format(currentDate, 'MMM yyyy')}
        </div>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onNavigate('next')}
          className="h-8 w-8 rounded-full p-0"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default MonthNavigator;
