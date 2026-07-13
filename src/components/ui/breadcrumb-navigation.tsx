
import React from 'react';
import { NavLink, useLocation, useSearchParams, useParams } from 'react-router-dom';
import { ChevronRight, LayoutPanelLeft, Slash, Crown } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface BreadcrumbItem {
  label: string | React.ReactNode;
  path: string;
}

const BreadcrumbNavigation = () => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const params = useParams();
  
  const getBreadcrumbs = (): BreadcrumbItem[] => {
    const path = location.pathname;
    
    const breadcrumbMap: Record<string, BreadcrumbItem[]> = {
      '/': [{ label: 'Dashboard', path: '/' }],
      '/hackathon': [
        { label: 'Dashboard', path: '/' },
        { label: 'Hackathons', path: '/hackathon' }
      ],
      '/add-hackathon': [
        { label: 'Dashboard', path: '/' },
        { label: 'Add Hackathon', path: '/add-hackathon' }
      ],
      '/calendar': [
        { label: 'Dashboard', path: '/' },
        { label: 'Calendar', path: '/calendar' }
      ],
      '/projects': [
        { label: 'Dashboard', path: '/' },
        { label: 'My Projects', path: '/projects' }
      ],
      '/generate': [
        { label: 'Dashboard', path: '/' },
        { label: 'Generate Ideas', path: '/generate' }
      ],
      '/saved': [
        { label: 'Dashboard', path: '/' },
        { label: 'Saved Ideas', path: '/saved' }
      ]
    };

    // Handle dynamic hackathon detail route with title from query parameter
    if (path.startsWith('/hackathon/')) {
      const hackathonTitle = searchParams.get('title');
      
      return [
        { label: 'Dashboard', path: '/' },
        { label: 'Hackathons', path: '/hackathon' },
        { 
          label: hackathonTitle ? hackathonTitle : <Skeleton className="h-3.5 w-32 inline-block" style={{marginBottom: '-2px'}} />, 
          path: path 
        }
      ];
    }

    // Handle saved idea detail route
    if (path.startsWith('/saved/')) {
      const ideaName = params.ideaName;
      const decodedIdeaName = ideaName ? decodeURIComponent(ideaName) : '';
      const truncatedName = decodedIdeaName.length > 30 
        ? decodedIdeaName.substring(0, 30) + '...' 
        : decodedIdeaName;
      
      return [
        { label: 'Dashboard', path: '/' },
        { label: 'Saved Ideas', path: '/saved' },
        { 
          label: truncatedName || <Skeleton className="h-3.5 w-32 inline-block" style={{marginBottom: '-2px'}} />, 
          path: path 
        }
      ];
    }
    
    return breadcrumbMap[path] || [{ label: 'Dashboard', path: '/' }];
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <div className="w-full px-6 py-4 border-b sticky top-[0px] border-border bg-background" style={{zIndex: '50'}}>
        <nav className="flex items-center space-x-2 text-sm">
          <LayoutPanelLeft className="h-4 w-4 text-muted-foreground" />
          {breadcrumbs.map((breadcrumb, index) => (
            <React.Fragment key={breadcrumb.path}>
              <Slash className="h-3 w-3 text-muted-foreground" style={{ transform: 'rotate(-20deg)'}} />
              {index === breadcrumbs.length - 1 ? (
                <span className="font-medium text-foreground">
                  {breadcrumb.label}
                </span>
              ) : (
                <NavLink
                  to={breadcrumb.path}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  {breadcrumb.label}
                </NavLink>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>
  );
};

export default BreadcrumbNavigation;
