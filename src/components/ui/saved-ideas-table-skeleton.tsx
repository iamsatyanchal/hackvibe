import React from 'react';
import { Skeleton } from './skeleton';

const SavedIdeasTableSkeleton = () => {
  return (
    <div className="space-y-4">
      <div className="border rounded-lg overflow-hidden">
       {/* Updated Table Header Skeleton */}
<div className="h-12 flex border-b bg-muted">
  <div className="w-10 p-2.5">
            <Skeleton className="h-4 w-4" />
          </div>
  <div className="w-[255px] p-2.5">
    <Skeleton className="h-4 w-[300px]" /> {/* Idea Name */}
  </div>
  <div className="w-[120px] p-2.5">
    <Skeleton className="h-4 w-[80px]" /> {/* Created At */}
  </div>
  <div className="w-[80px] p-2.5">
    <Skeleton className="h-4 w-[40px]" /> {/* Match */}
  </div>
  <div className="w-[100px] p-2.5">
    <Skeleton className="h-4 w-[70px]" /> {/* Level */}
  </div>
  <div className="w-[230px] p-2.5">
    <Skeleton className="h-4 w-[240px]" /> {/* Tech Stack */}
  </div>
  <div className="w-[90px] p-2.5">
    <Skeleton className="h-4 w-[60px]" /> {/* APIs */}
  </div>
  <div className="w-[80px] p-2.5">
    <Skeleton className="h-4 w-[40px]" /> {/* Actions */}
  </div>
</div>


       {/* Updated Table Rows Skeleton */}
{[...Array(8)].map((_, index) => (
  <div key={index} className="flex border-b last:border-b-0">
      <div className="w-10 p-2.5 flex items-center">
    <Skeleton className="h-6 w-6" />
  </div>
    <div className="w-[255px] p-2.5 flex items-center">
      <Skeleton className="h-4 w-[275px]" /> {/* Idea Name */}
    </div>
    <div className="w-[120px] p-2.5 flex items-center">
      <Skeleton className="h-4 w-[7rem]" /> {/* Created At */}
    </div>
    <div className="w-[80px] p-2.5 flex items-center">
      <Skeleton className="h-4 w-10" /> {/* Match */}
    </div>
    <div className="w-[100px] p-2.5 flex items-center">
      <Skeleton className="h-4 w-[70px]" /> {/* Level */}
    </div>
    <div className="w-[230px] p-2.5 flex items-center">
      <Skeleton className="h-4 w-[240px]" /> {/* Tech Stack */}
    </div>
    <div className="w-[90px] p-2.5 flex items-center">
      <Skeleton className="h-4 w-[60px]" /> {/* APIs */}
    </div>
    <div className="w-[80px] p-2.5 flex items-center">
      <div className="flex gap-2">
        <Skeleton className="h-8 w-8" /> {/* Copy */}
        <Skeleton className="h-8 w-8" /> {/* Delete */}
      </div>
    </div>
  </div>
))}

      </div>

      {/* Pagination Skeleton */}
      <div className="flex justify-between items-center">
        <Skeleton className="h-4 w-40" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-8 w-20" />
        </div>
      </div>
    </div>
  );
};

export default SavedIdeasTableSkeleton;

