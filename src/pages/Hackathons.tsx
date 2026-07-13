import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import UserMenu from '../components/auth/UserMenu';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import HackathonFilters from '../components/HackathonFilters';
import AddHackathonModal from '../components/AddHackathonModal';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { CalendarDays, Calendar, MapPin, Users, Search, Plus, CircleArrowOutUpRight } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import NotificationBell from '../components/ui/notification-bell';
import { useQuery } from '@tanstack/react-query';
import Alien from './alien.svg?react';

interface Hackathon {
  id: string;
  name: string;
  description: string;
  image: string;
  start_date: string;
  end_date: string;
  location: string;
  status: 'upcoming' | 'active' | 'completed';
  participants: number;
  max_participants: number;
  website?: string;
  tech_stacks: string[];
}

const Hackathons = () => {
  const { toast } = useToast();

  // Function to calculate hackathon status based on dates
  const calculateStatus = (startDate: string, endDate: string): 'upcoming' | 'active' | 'completed' => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Set time to start of day for accurate comparison
    now.setHours(0, 0, 0, 0);
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
    
    if (now < start) {
      return 'upcoming';
    } else if (now >= start && now <= end) {
      return 'active';
    } else {
      return 'completed';
    }
  };

  const { data: hackathons = [], isLoading, isFetching } = useQuery({
    queryKey: ['hackathons'],
    queryFn: async () => {
      const hackathonData = await apiRequest<any[]>('/hackathons');
      return hackathonData?.map(hackathon => ({
        id: hackathon.id,
        name: hackathon.name,
        description: hackathon.description || '',
        coverimg : hackathon.cover_image,
        image: hackathon.image || `https://api.dicebear.com/9.x/shapes/svg?seed=${hackathon.id}`,
        start_date: hackathon.start_date,
        end_date: hackathon.end_date,
        location: hackathon.location,
        status: calculateStatus(hackathon.start_date, hackathon.end_date),
        participants: hackathon.participants || 0,
        max_participants: hackathon.max_participants || 0,
        website: hackathon.website,
        tech_stacks: hackathon.tech_stacks || []
      })) || [];
    },
    staleTime: 1000 * 60 * 60, // 1 hour
    cacheTime: 1000 * 60 * 60 * 2, // 2 hours
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: 'Failed to load hackathons',
        variant: 'destructive',
      });
    },
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<string[]>(['active', 'upcoming', 'completed']);
  const [showAddModal, setShowAddModal] = useState(false);

  const filteredHackathons = Array.isArray(hackathons) ? hackathons.filter(hackathon =>
    hackathon.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    hackathon.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    hackathon.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    hackathon.tech_stacks.some(tech =>
      tech.toLowerCase().includes(searchQuery.toLowerCase())
    )
  ).filter(hackathon => selectedFilters.length === 0 || selectedFilters.includes(hackathon.status)) : [];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

   const truncateTitle = (title: string, maxLength: number = 22) => {
    return title.length > maxLength ? title.substring(0, maxLength) + '..' : title;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        // return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 border-b border-r';
        return 'border-green-100 dark:border-green-900 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-300 border-b border-r';
      case 'upcoming':
        return 'border-blue-100 dark:border-blue-900 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300 border-b border-r';
      case 'completed':
        return 'border-gray-100 dark:border-gray-900 bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-300 border-b border-r';
      default:
        return 'text-gray-800 dark:text-gray-300 border-b border-r';
    }
  };

  if (isLoading && !hackathons) {
    // show skeleton
    return (
      <ProtectedRoute>
        <DashboardLayout>
          <div className="space-x-2 flex fixed top-[0.5rem] right-6 z-[50]">
            <NotificationBell />
            <UserMenu />
          </div>
          {/* Ghost Skeleton Loader for Search/Filter Section */}
          <div className="flex gap-x-3 gap-y-2 flex-row items-center place-content-start flex-wrap animate-pulse">
            <div className="relative grow min-w-0">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none">
                <div className="h-4 w-4 bg-muted rounded" />
              </div>
              <div className="w-full h-10 bg-muted rounded-lg" />
              <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-2 py-1.5 px-2.5 rounded-md">
                <div className="h-4 w-4 bg-muted rounded" />
                <div className="h-3 w-10 bg-muted rounded" />
              </div>
            </div>
            <div className="min-w-36 h-10 bg-muted rounded-lg" />
          </div>
          {/* Ghost Skeleton Loader for Hackathon Cards */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 mt-6 animate-pulse">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="relative space-y-4 rounded-lg border bg-background p-6 shadow-sm">
                <div className="absolute top-0 left-0 rotate-180">
                  <div className="h-5 w-20 rounded-t-md bg-muted px-2 py-1 text-xs font-semibold tracking-wider" style={{borderRadius: '0.35rem 0px'}}></div>
                </div>
                <div className="flex items-start justify-between mt-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-muted rounded-lg border border-border"></div>
                    <div className="space-y-2">
                      <div className="h-4 w-40 rounded bg-muted"></div>
                      <div className="h-3 w-24 rounded bg-muted"></div>
                    </div>
                  </div>
                  <div className="h-8 w-8 translate-y-[-14px] rounded bg-muted"></div>
                </div>
                <div className="space-y-1">
                  <div className="h-3 w-full rounded bg-muted"></div>
                  <div className="h-3 w-[90%] rounded bg-muted"></div>
                  <div className="h-3 w-[70%] rounded bg-muted"></div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="h-6 w-12 rounded-full bg-muted"></div>
                  <div className="h-6 w-14 rounded-full bg-muted"></div>
                  <div className="h-6 w-10 rounded-full bg-muted"></div>
                </div>
              </div>
            ))}
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <DashboardLayout>
       <div className="space-x-2 flex fixed top-[0.5rem] right-6 z-[50]">
          <NotificationBell />
          <UserMenu />
        </div>
        
        <div className="space-y-6 bg-background">
          <div className="flex gap-x-3 gap-y-2 flex-row items-center place-content-start flex-wrap">
            {/* Search Bar + Filter Button Inside */}
            <div className="relative grow min-w-0">
              {/* Search Icon */}
              <div className="absolute left-4 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none">
                <Search className="size-[1em]" />
              </div>

              {/* Search Input */}
              <input
                type="text"
                placeholder="Search hackathons..."
                className="border duration-100 ease-out outline-none focus:outline-none focus:ring-0 focus:border-outline appearance-none min-h-0 self-stretch bg-background text-foreground text-[0.8125rem] leading-tight break-words transition duration-150 disabled:text-secondary-foreground/50 py-2.5 rounded-lg sm:text-sm w-full truncate px-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />

              {/* Filters Component Inside Input */}
              <HackathonFilters 
                selectedFilters={selectedFilters}
                onFiltersChange={setSelectedFilters}
              />
            </div>

            {/* Add Hackathon Button */}
            <Button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="border duration-100 ease-out outline-none bg-background text-foreground text-[0.8125rem] leading-tight transition duration-150 px-4 py-2.5 rounded-lg sm:text-sm flex items-center justify-center gap-2 w-auto min-w-36 max-sm:flex-1 hover:bg-accent"
            >
              <Plus className="size-4" />
              <span className="pointer-events-none">Add Hackathon</span>
            </Button>
          </div>

          {/* Optionally, show a subtle updating indicator */}
          {isFetching && hackathons && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 mt-6 animate-pulse">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="relative space-y-4 rounded-lg border bg-background p-6 shadow-sm">
              <div className="absolute top-0 left-0 rotate-180">
                <div className="h-5 w-20 rounded-t-md bg-muted px-2 py-1 text-xs font-semibold tracking-wider" style={{borderRadius: '0.35rem 0px'}}></div>
              </div>
              <div className="flex items-start justify-between mt-3">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-muted rounded-lg border border-border"></div>
                  <div className="space-y-2">
                    <div className="h-4 w-40 rounded bg-muted"></div>
                    <div className="h-3 w-24 rounded bg-muted"></div>
                  </div>
                </div>
                <div className="h-8 w-8 translate-y-[-14px] rounded bg-muted"></div>
              </div>
              <div className="space-y-1">
                <div className="h-3 w-full rounded bg-muted"></div>
                <div className="h-3 w-[90%] rounded bg-muted"></div>
                <div className="h-3 w-[70%] rounded bg-muted"></div>
              </div>
              <div className="flex flex-wrap gap-2">
                <div className="h-6 w-12 rounded-full bg-muted"></div>
                <div className="h-6 w-14 rounded-full bg-muted"></div>
                <div className="h-6 w-10 rounded-full bg-muted"></div>
              </div>
            </div>
          ))}
        </div>
          )}

          {/* Hackathons Grid */}
          {!isLoading && Array.isArray(hackathons) && filteredHackathons.length === 0 && (
            <div className="p-2 text-center">
             <Alien className="mx-auto w-[280px]" style={{width: '280px'}} />
              <h3 className="text-xl font-semibold mb-2" style={{marginTop: '-22px'}}>
                {searchQuery ? 'No matching hackathons found' : 'No hackathons yet'}
              </h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery 
                  ? 'Try adjusting your search terms or filters.'
                  : 'Start by adding a new hackathon!'}
              </p>
            </div>
          )}
          {filteredHackathons.length > 0 && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredHackathons.map((hackathon) => (
                <Card key={hackathon.id} className="group hover:bg-accent/50 transition-colors">
                  <div className="absolute -left-8 top-6 -rotate-90 origin-top-left" style={{position: 'sticky',rotate: '90deg',width: 'fit-content', zIndex: '9'}}>
                    <div className={`${getStatusColor(hackathon.status)} px-2 py-1 rounded-t-md text-xs font-semibold tracking-wider rounded-md`} style={{borderRadius: '0.35rem 0px'}}>
                      {hackathon.status.toUpperCase()}
                    </div>
                  </div>
                  <NavLink to={`/hackathon/${hackathon.id}`}>
                    <CardContent className="p-0 space-y-4">
                      {/* Cover Image */}
                      <div className="relative w-full h-[161.5px] overflow-hidden" style={{marginTop: '-1.56rem', borderRadius: '0.5rem 0.5rem 0 0'}}>
                        <img
                          src={hackathon.coverimg || hackathon.image}
                          alt={`${hackathon.name} cover`}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/10" />
                      </div>

                     
                      {/* Content Section */}
                      <div className="px-3.5 pb-4 space-y-4">
                        {/* Header: Image + Name + Location + Dates */}
                        <div className="flex items-start justify-between">
                          <div className="flex items-center space-x-3">
                            <img
                              src={hackathon.image}
                              alt={hackathon.name}
                              className="w-12 h-12 rounded-full object-cover border border-border"
                            />
                            <div className="min-w-0">
                              <h3 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                                {truncateTitle(hackathon.name)}
                              </h3>
                              <div className="flex items-center text-sm text-muted-foreground mt-1">
                                <MapPin className="h-4 w-4 mr-1" />
                                {hackathon.location.length > 29 ? hackathon.location.slice(0, 27) + ".." : hackathon.location}
                              </div>
                            </div>
                          </div>

                          {hackathon.website && (
                            <a
                              href={hackathon.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Button
                                variant="ghost"
                                size="sm"
                                style={{ transform: 'scale(1.35) translate(-3px, 1px)' }}
                                className="text-muted-foreground p-1 h-auto"
                              >
                                <CircleArrowOutUpRight className="h-4 w-4" />
                              </Button>
                            </a>
                          )}
                        </div>

                        {/* Description 
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {hackathon.description.slice(0, 125)}
                        </p>*/}

                        {/* Tech Stack
                        <div className="flex flex-wrap gap-2">
                          {hackathon.tech_stacks.slice(0, 5).map((tech, index) => (
                            <Badge key={index} variant="outline" className="text-xs rounded-md">
                              {tech}
                            </Badge>
                          ))}
                          {hackathon.tech_stacks.length > 5 && (
                            <Badge variant="outline" className="text-xs rounded-md">
                              +{hackathon.tech_stacks.length - 5}
                            </Badge>
                          )}
                        </div> */}
                      </div>
                    </CardContent>
                  </NavLink>
                  
  <div className="bottom-0 left-0 w-full border-t border-border px-4 py-2 flex justify-between items-center">
    <span className="flex items-center text-sm font-medium text-muted-foreground gap-1">
      <CalendarDays className="mb-0.5 h-4 w-4 mr-1" />
      {formatDate(hackathon.start_date)} 
    </span>
    <div className="space-x-1 flex align-center">
    <Badge key="1" variant="outline" className="text-xs rounded-md">
     {hackathon.tech_stacks[0]}
    </Badge>
    <Badge key="2" variant="outline" className="text-xs rounded-md">
     {hackathon.tech_stacks[1]}
    </Badge>
</div>
  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Empty State 
          {!isLoading && Array.isArray(hackathons) && filteredHackathons.length === 0 && (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium text-foreground mb-2">No hackathons found</h3>
              <p className="text-muted-foreground">
                {searchQuery || selectedFilters.length < 3 ? 'Try adjusting your search terms or filters' : 'No hackathons available at the moment'}
              </p>
            </div>
          )}*/}
        </div>

        {/* Add Hackathon Modal */}
        <AddHackathonModal 
          isOpen={showAddModal} 
          onClose={() => setShowAddModal(false)} 
        />
      </DashboardLayout>
    </ProtectedRoute>
  );
};

export default Hackathons;
