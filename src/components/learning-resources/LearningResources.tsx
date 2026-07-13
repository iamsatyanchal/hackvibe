import React from 'react';
import { Clock } from 'lucide-react';
import { demoLearningResources } from '@/data/demo-learning-resources';

interface LearningResourcesProps {
  data?: any;
  isVisible: boolean;
}

const LearningResources: React.FC<LearningResourcesProps> = ({ data, isVisible }) => {
  const resourcesData = data || demoLearningResources;

  if (!isVisible) return null;

  return (
    <div className="w-full text-foreground">
      {/* Categories */}
      <div className="space-y-6">
        {resourcesData.categories?.map((category: any, categoryIndex: number) => (
          <div key={categoryIndex}>
            {/* Title with line continuing to the right */}
            <div className="flex items-center gap-3 mb-3">
              <h4 className="text-sm font-medium text-muted-foreground whitespace-nowrap">
                {category.title}
              </h4>
              <div className="h-px bg-border flex-1" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {category.resources?.map((resource: any, resourceIndex: number) => (
                <div
                  key={resourceIndex}
                  onClick={() => window.open(resource.url, '_blank')}
                  className="flex flex-col p-3 rounded-md hover:bg-muted/60 transition-colors border border-border/50 cursor-pointer hover:shadow-sm"
                >
                  {/* Top: Favicon, Title and Type */}
                  <div className="flex items-center gap-2 mb-2">
                    <img 
                      src={`https://www.google.com/s2/favicons?domain=${resource.url}&sz=16`} 
                      alt="favicon" 
                      className="w-4 h-4 flex-shrink-0"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                    <span className="text-sm font-medium truncate flex-1">{resource.title}</span>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded flex-shrink-0">
                      {resource.type}
                    </span>
                  </div>

                  {/* Bottom: URL and Time */}
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="text-blue-500 flex-1 min-w-0">
                      {(resource.url.length > 41 ? `${resource.url.substring(0, 41)}...` : resource.url).replace("https://", "").replace("www.", "")}
                    </span>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Clock className="h-3 w-3" />
                      {resource.estimatedTime}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Recommended Section */}
        <div>
          <div className="flex items-center gap-3 mb-3 mt-2">
            <h4 className="text-sm font-semibold text-muted-foreground whitespace-nowrap">
              Recommended
            </h4>
            <div className="h-px bg-border flex-1" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {resourcesData.recommended?.map((resource: any, index: number) => (
              <div
                key={index}
                onClick={() => window.open(resource.url, '_blank')}
                className="flex flex-col p-3 rounded-md hover:bg-muted/60 transition-colors border border-border/50 cursor-pointer hover:shadow-sm"
              >
                {/* Top: Favicon, Title and Type */}
                <div className="flex items-center gap-2 mb-2">
                  <img 
                    src={`https://www.google.com/s2/favicons?domain=${resource.url}&sz=16`} 
                    alt="favicon" 
                    className="w-4 h-4 flex-shrink-0"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  <span className="text-sm font-medium truncate flex-1">{resource.title}</span>
                  <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded flex-shrink-0">
                    {resource.type}
                  </span>
                </div>

                {/* Bottom: URL and Time */}
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="text-blue-500 flex-1 min-w-0">
                    {(resource.url.length > 41 ? `${resource.url.substring(0, 41)}...` : resource.url).replace("https://", "").replace("www.", "")}
                  </span>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Clock className="h-3 w-3" />
                    {resource.estimatedTime}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningResources;
