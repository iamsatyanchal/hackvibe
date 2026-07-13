
import React from 'react';
import { Skeleton } from './skeleton';

const SavedIdeaSkeleton = () => {
  return (
    <div className="w-full">
    

      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Side: Features & Stack */}
        <div className="md:col-span-2 space-y-6">
          {/* Title and Description */}
          <div>
            <Skeleton className="h-6 w-3/4 mb-2" />
            <Skeleton className="h-4 w-full mb-1" />
            <Skeleton className="h-4 w-full mb-1" />
            <Skeleton className="h-4 w-2/3" />
          </div>

          {/* Problem Solved */}
          <div>
            <Skeleton className="h-5 w-32 mb-2" />
            <Skeleton className="h-4 w-full mb-1" />
            <Skeleton className="h-4 w-4/5" />
          </div>

          {/* Core Features */}
          <div>
            <Skeleton className="h-5 w-28 mb-2" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-4 w-3/6" />
              <Skeleton className="h-4 w-5/5" />
            </div>
          </div>

           {/* Bonus Features */}
          <div>
            <Skeleton className="h-5 w-28 mb-2" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </div>
          
          {/* Tech Stack */}
          <div>
            <Skeleton className="h-5 w-24 mb-2" />
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-6 w-14" />
              <Skeleton className="h-6 w-18" />
            </div>
          </div>
        </div>

        {/* Right Side: Actions & APIs */}
        <div className="md:col-span-1 space-y-4">
          {/* Action Buttons */}
          <div className="space-y-2.5">
            <Skeleton className="h-9 w-full" />
            <div className="flex gap-2">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          </div>

          {/* Free APIs Section */}
          <div className="space-y-2">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
             <Skeleton className="h-16 w-full" />
             <Skeleton className="h-16 w-full" />
             <Skeleton className="h-16 w-full" />
             <Skeleton className="h-16 w-full" />
          </div>
        </div>
      </div>

      {/* Bottom Border */}
      <div className="mt-8 border-t border-border w-full" style={{
        marginLeft: '-2rem',
        width: '-webkit-fill-available',
        marginRight: '-2rem'
      }}/>
    </div>
  );
};

export default SavedIdeaSkeleton;
