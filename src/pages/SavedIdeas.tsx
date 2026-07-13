import React, { useState, useEffect, useMemo } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Search, Lightbulb } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { apiRequest } from '@/lib/api';
import { toast } from '@/hooks/use-toast';
import { SavedIdeaData } from '@/types/saved-ideas';
import NotificationBell from '../components/ui/notification-bell';
import UserMenu from '../components/auth/UserMenu';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import SavedIdeasFilters from '../components/SavedIdeasFilters';
import SavedIdeasTableSkeleton from '../components/ui/saved-ideas-table-skeleton';
import SavedIdeasTable from '../components/SavedIdeasTable';
import Idea from './ideaaa.svg?react';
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

interface SavedIdea {
  id: string;
  idea_data: SavedIdeaData;
  created_at: string;
  hackathon_id?: string;
}

const SavedIdeas = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [ideaToDelete, setIdeaToDelete] = useState<string | null>(null);
  const [complexityRange, setComplexityRange] = useState<[number, number]>([0, 3]);
  const [themeMatchRange, setThemeMatchRange] = useState<[number, number]>([0, 100]);
  const [selectedComplexityLevels, setSelectedComplexityLevels] = useState<string[]>(['Beginner', 'Intermediate', 'Advanced', 'Expert']);

  const { data: savedIdeas = [], isLoading } = useQuery({
    queryKey: ['savedIdeas', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const data = await apiRequest<any[]>('/saved-ideas');
      return data.map(item => ({
        ...item,
        idea_data: item.idea_data as unknown as SavedIdeaData
      })) as SavedIdea[];
    },
    enabled: !!user,
  });

  const filteredIdeas = useMemo(() => {
    return savedIdeas.filter(idea => {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = searchQuery === '' || 
        idea.idea_data.title.toLowerCase().includes(searchLower) ||
        idea.idea_data.description.toLowerCase().includes(searchLower) ||
        idea.idea_data.problem_solved?.toLowerCase().includes(searchLower) ||
        (idea.idea_data.techStack || []).some(tech => 
          tech.toLowerCase().includes(searchLower)
        ) ||
        (idea.idea_data.core_features || []).some(feature => 
          feature.toLowerCase().includes(searchLower)
        );

      const themeMatchPercent = idea.idea_data.theme_match_percent || 0;
      const matchesThemeMatch = themeMatchPercent >= themeMatchRange[0] && themeMatchPercent <= themeMatchRange[1];

      const matchesComplexityLevel = selectedComplexityLevels.length === 0 || 
        selectedComplexityLevels.includes(idea.idea_data.difficulty || 'Intermediate');

      return matchesSearch && matchesThemeMatch && matchesComplexityLevel;
    });
  }, [savedIdeas, searchQuery, themeMatchRange, selectedComplexityLevels]);

  const deleteMutation = useMutation({
    mutationFn: async (ideaId: string) => {
      await apiRequest(`/saved-ideas/${ideaId}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedIdeas', user?.id] });
      toast({
        title: "Success",
        description: "Idea removed from saved ideas.",
      });
      setDeleteDialogOpen(false);
      setIdeaToDelete(null);
    },
    onError: (error) => {
      console.error('Delete error:', error);
      toast({
        title: "Error",
        description: "Failed to remove idea. Please try again.",
        variant: "destructive",
      });
      setDeleteDialogOpen(false);
      setIdeaToDelete(null);
    },
  });

  const handleDeleteClick = (ideaId: string) => {
    setIdeaToDelete(ideaId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (ideaToDelete) {
      deleteMutation.mutate(ideaToDelete);
    }
  };

  if (isLoading) {
    return (
      <ProtectedRoute>
      <DashboardLayout>
         <div className="space-x-2 flex fixed top-[0.5rem] right-6 z-[50]">
          <NotificationBell />
          <UserMenu />
        </div>
        <div className="">
          <div className="space-y-6">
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

            <SavedIdeasTableSkeleton />
          </div>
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
      <div className="">
        <div className="space-y-6">
           <div className="flex gap-x-3 gap-y-2 flex-row items-center place-content-start flex-wrap">
             <div className="relative grow min-w-0">
               <div className="absolute left-4 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none">
                 <Search className="size-[1em]" />
               </div>

               <input
                 type="text"
                 placeholder="Search saved ideas..."
                 className="border duration-100 ease-out outline-none focus:outline-none focus:ring-0 focus:border-outline appearance-none min-h-0 self-stretch bg-background text-foreground text-[0.8125rem] leading-tight break-words transition duration-150 disabled:text-secondary-foreground/50 py-2.5 rounded-lg sm:text-sm w-full truncate px-10"
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
               />

                <SavedIdeasFilters 
                  complexityRange={complexityRange}
                  onComplexityChange={setComplexityRange}
                  themeMatchRange={themeMatchRange}
                  onThemeMatchChange={setThemeMatchRange}
                  selectedComplexityLevels={selectedComplexityLevels}
                  onComplexityLevelsChange={setSelectedComplexityLevels}
                />
             </div>

            <div className="border duration-100 ease-out outline-none bg-background text-foreground text-[0.8125rem] leading-tight px-4 py-2.5 rounded-lg sm:text-sm flex items-center justify-center gap-2 w-auto min-w-36">
              <Lightbulb className="h-4 w-4 text-primary" />
              <span className="pointer-events-none">{filteredIdeas.length} saved</span>
            </div>
          </div>

          {filteredIdeas.length === 0 ? (
            <div>
              <div className="p-2 text-center">
                <Idea className="mx-auto w-[280px]" style={{width: '280px'}} />
                <h3 className="text-xl font-semibold mb-2" style={{marginTop: '-22px'}}>
                  {searchQuery ? 'No matching ideas found' : 'No saved ideas yet'}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery 
                    ? 'Try adjusting your search terms to find what you\'re looking for.'
                    : 'Start generating project ideas and bookmark the ones you like!'
                  }
                </p>
                {/* {!searchQuery && (
                  <Button asChild>
                    <a href="/generate">Generate Ideas</a>
                  </Button>
                )}*/}
              </div>
            </div>
          ) : (
            <SavedIdeasTable 
              ideas={filteredIdeas}
              onDeleteClick={handleDeleteClick}
            />
          )}
        </div>

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Saved Idea</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this saved idea? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleConfirmDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DashboardLayout>
    </ProtectedRoute>
  );
};

export default SavedIdeas;
