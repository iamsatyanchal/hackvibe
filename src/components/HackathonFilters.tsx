
import React, { useState } from 'react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { ListFilter, X } from 'lucide-react';

interface FilterOption {
  value: string;
  label: string;
  color: string;
}

interface HackathonFiltersProps {
  selectedFilters: string[];
  onFiltersChange: (filters: string[]) => void;
}

const filterOptions: FilterOption[] = [
  { value: 'active', label: 'Active', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' },
  { value: 'upcoming', label: 'Upcoming', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' },
  { value: 'completed', label: 'Completed', color: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300' }
];

const HackathonFilters: React.FC<HackathonFiltersProps> = ({ selectedFilters, onFiltersChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleFilter = (filterValue: string) => {
    if (selectedFilters.includes(filterValue)) {
      onFiltersChange(selectedFilters.filter(f => f !== filterValue));
    } else {
      onFiltersChange([...selectedFilters, filterValue]);
    }
  };

  const clearAllFilters = () => {
    onFiltersChange([]);
  };

  return (
    <div className="relative">
      {/* Filter Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="absolute right-1.5 flex items-center gap-2 py-1.5 px-2.5 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
        style={{ top: '-37px' }}
        >
        <ListFilter className="size-4" />
        <span className="text-sm leading-none max-sm:sr-only">Filters</span>
        {selectedFilters.length > 0 && (
          <Badge variant="secondary" className="ml-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
            {selectedFilters.length}
          </Badge>
        )}
      </button>

{isOpen && (
  <>
    {/* Backdrop */}
    <div
      className="fixed inset-0 z-40"
      onClick={() => setIsOpen(false)}
    />

    {/* Animated Dropdown */}
    <div className="absolute right-0 top-full mt-2 z-[45] animate-fade-in border border-border rounded-md shadow-md bg-popover p-2 space-y-3 transition-all duration-200">
      {filterOptions.map((option) => (
        <label
          key={option.value}
          htmlFor={option.value}
          className="flex items-center gap-2 cursor-pointer text-sm px-2 py-1 rounded transition-colors"
        >
          <input
            type="checkbox"
            id={option.value}
            checked={selectedFilters.includes(option.value)}
            onChange={() => toggleFilter(option.value)}
            className="peer hidden"
          />
          <div className="h-4 w-4 rounded-sm border border-input peer-checked:bg-primary peer-checked:border-primary transition-colors duration-200 flex items-center justify-center">
            {selectedFilters.includes(option.value) && (
              <svg
                className="w-3 h-3 text-white dark:text-gray-800"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                viewBox="0 0 24 24"
              >
                <path d="M5 13l4 4L19 7" />
              </svg>
            )}
          </div>
          <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${option.color}`}>
            {option.label}
          </span>
        </label>
      ))}
    </div>
  </>
)}
    </div>
  );
};

export default HackathonFilters;
