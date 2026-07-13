import React, { useState, useMemo } from 'react';
import { Badge } from './ui/badge';
import { Slider } from './ui/slider';
import { ListFilter } from 'lucide-react';

interface SavedIdeasFiltersProps {
  complexityRange: [number, number];
  onComplexityChange: (range: [number, number]) => void;
  themeMatchRange: [number, number];
  onThemeMatchChange: (range: [number, number]) => void;
  selectedComplexityLevels: string[];
  onComplexityLevelsChange: (levels: string[]) => void;
}

const complexityLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

const SavedIdeasFilters: React.FC<SavedIdeasFiltersProps> = ({ 
  complexityRange, 
  onComplexityChange,
  themeMatchRange,
  onThemeMatchChange,
  selectedComplexityLevels,
  onComplexityLevelsChange
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleComplexitySliderChange = (values: number[]) => {
    onComplexityChange([values[0], values[1]]);
  };

  const handleThemeMatchSliderChange = (values: number[]) => {
    onThemeMatchChange([values[0], values[1]]);
  };

  const toggleComplexityLevel = (level: string) => {
    if (selectedComplexityLevels.includes(level)) {
      onComplexityLevelsChange(selectedComplexityLevels.filter(l => l !== level));
    } else {
      onComplexityLevelsChange([...selectedComplexityLevels, level]);
    }
  };

  const defaultComplexityRange: [number, number] = [0, 3];
  const defaultThemeMatchRange: [number, number] = [0, 100];
  const defaultComplexityLevels = complexityLevels;

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (
      complexityRange[0] !== defaultComplexityRange[0] ||
      complexityRange[1] !== defaultComplexityRange[1]
    ) count++;

    if (
      themeMatchRange[0] !== defaultThemeMatchRange[0] ||
      themeMatchRange[1] !== defaultThemeMatchRange[1]
    ) count++;

    if (
      selectedComplexityLevels.length !== defaultComplexityLevels.length
    ) count++;

    return count;
  }, [complexityRange, themeMatchRange, selectedComplexityLevels]);

  const isFiltered = activeFiltersCount > 0;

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
        
          <Badge variant="secondary" className="ml-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
            2
          </Badge>
        
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Animated Dropdown */}
          <div className="absolute right-0 top-full mt-2 z-[45] animate-fade-in border border-border rounded-md shadow-md bg-popover p-4 space-y-4 transition-all duration-200 min-w-64">
            {/* Theme Match Percentage Filter */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium">Theme Match %</label>
                <button
                  onClick={() => onThemeMatchChange(defaultThemeMatchRange)}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Reset
                </button>
              </div>

              <div className="space-y-3">
                <Slider
                  value={themeMatchRange}
                  onValueChange={handleThemeMatchSliderChange}
                  min={0}
                  max={100}
                  step={1}
                  className="w-full"
                />

                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{themeMatchRange[0]}%</span>
                  <span>{themeMatchRange[1]}%</span>
                </div>
              </div>
            </div>

            {/* Complexity Level Filter */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium">Complexity Level</label>
                <button
                  onClick={() => onComplexityLevelsChange(defaultComplexityLevels)}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Reset
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {complexityLevels.map((level) => (
                  <label
                    key={level}
                    htmlFor={level}
                    className="flex items-center gap-2 cursor-pointer text-sm py-1 rounded transition-colors"
                  >
                    <input
                      type="checkbox"
                      id={level}
                      checked={selectedComplexityLevels.includes(level)}
                      onChange={() => toggleComplexityLevel(level)}
                      className="peer hidden"
                    />
                    <div className="h-4 w-4 rounded-sm border border-input peer-checked:bg-primary peer-checked:border-primary transition-colors duration-200 flex items-center justify-center">
                      {selectedComplexityLevels.includes(level) && (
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
                    <span className="text-xs font-medium">
                      {level}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default SavedIdeasFilters;
