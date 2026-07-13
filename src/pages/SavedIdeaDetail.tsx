
import React, { useState } from 'react';
import { useParams, Navigate, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { apiRequest } from '@/lib/api';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Loader, Component, Book } from 'lucide-react';
import SavedProjectIdeaCard from '@/components/ui/saved-project-idea-card';
import NotificationBell from '@/components/ui/notification-bell';
import UserMenu from '@/components/auth/UserMenu';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { SavedIdeaData } from '@/types/saved-ideas';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/hooks/use-toast';
import SavedIdeaSkeleton from '@/components/ui/saved-idea-skeleton';
import SystemArchitecture from '@/components/system-architecture/SystemArchitecture';
import LearningResources from '@/components/learning-resources/LearningResources';
import ProjectAIChat from '@/components/chat/ProjectAIChat';
import AIInterviewPrep from '@/components/interview-prep/AIInterviewPrep';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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

const SavedIdeaDetail = () => {
  const { ideaName } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [generatingArchitecture, setGeneratingArchitecture] = useState(false);
  const [architectureGenerated, setArchitectureGenerated] = useState(false);
  const [architectureData, setArchitectureData] = useState(null);
  const [generatingLearningResources, setGeneratingLearningResources] = useState(false);
  const [learningResourcesGenerated, setLearningResourcesGenerated] = useState(false);
  const [learningResourcesData, setLearningResourcesData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  const { data: savedIdea, isLoading, error } = useQuery({
    queryKey: ['savedIdea', ideaName, user?.id],
    queryFn: async () => {
      if (!user || !ideaName) return null;

      const matchedIdea = await apiRequest<any>(`/saved-ideas/by-title/${encodeURIComponent(ideaName)}`);

      if (!matchedIdea) return null;

      return {
        ...matchedIdea,
        idea_data: matchedIdea.idea_data as unknown as SavedIdeaData
      } as SavedIdea;
    },
    enabled: !!user && !!ideaName,
  });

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
      navigate('/saved');
    },
    onError: (error) => {
      console.error('Delete error:', error);
      toast({
        title: "Error",
        description: "Failed to remove idea. Please try again.",
        variant: "destructive",
      });
      setDeleteDialogOpen(false);
    },
  });

  if (isLoading) {
    return (
      <ProtectedRoute>
        <DashboardLayout>
          <div className="space-x-2 flex fixed top-[0.5rem] right-6 z-[50]">
            <NotificationBell />
            <UserMenu />
          </div>
          <div className="space-y-6">
            <SavedIdeaSkeleton/>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  if (error || !savedIdea) {
    return <Navigate to="/saved" replace />;
  }

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (savedIdea) {
      deleteMutation.mutate(savedIdea.id);
    }
  };

  const generateArchitecture = async () => {
    if (!savedIdea || generatingArchitecture || architectureGenerated) return;

    setGeneratingArchitecture(true);
    
    try {
      const response = await fetch('https://back-milena-api-point-871c15b3.koyeb.app/generatesysarch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          detailes: savedIdea.idea_data
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate architecture');
      }

      const data = await response.json();
      setArchitectureData(data);
      setArchitectureGenerated(true);
      // Only switch to architecture tab after successful data fetch
      setActiveTab('architecture');
      toast({
        title: "Success!",
        description: "System architecture generated successfully!",
      });
    } catch (error) {
      console.error('Error generating architecture:', error);
      toast({
        title: "Error",
        description: "Failed to generate system architecture. Please try again.",
        variant: "destructive",
      });
    } finally {
      setGeneratingArchitecture(false);
    }
  };

  const generateLearningResources = async () => {
    if (!savedIdea || generatingLearningResources || learningResourcesGenerated) return;

    setGeneratingLearningResources(true);
    
    try {
      // First, fetch YouTube learning resources for each tech stack
      const techStacks = savedIdea.idea_data.techStack || [];
      let youtubeResources = [];
      
      for (const techStack of techStacks) {
        try {
          const youtubeResponse = await fetch(`https://api-point-search.vercel.app/search?query=${encodeURIComponent(techStack + ' youtube learning')}&numResults=8`);
          if (youtubeResponse.ok) {
            const youtubeData = await youtubeResponse.json();
            youtubeResources.push({
              techStack: techStack,
              resources: youtubeData
            });
          }
        } catch (error) {
          console.error(`Error fetching YouTube resources for ${techStack}:`, error);
        }
      }

      const GROQ_API_KEY = (import.meta as any).env?.VITE_GROQ_API_KEY || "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";
      
      // Remove project_prompt from idea_data before sending to API
      const { project_prompt, ...cleanIdeaData } = savedIdea.idea_data;
      
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content: `You are an AI assistant that generates learning resources for projects. Given a project's details, you must generate relevant learning resources in a specific JSON format.

PROJECT DATA:
${JSON.stringify(cleanIdeaData, null, 2)}

YOUTUBE RESOURCES FOUND:
${JSON.stringify(youtubeResources, null, 2)}

Based on this project data and the YouTube resources provided, generate learning resources use your own brain and trainign data and youtube resouces provide that match the exact JSON structure shown below. Focus on the technologies used in the project (${savedIdea.idea_data.techStack?.join(', ') || 'the tech stack mentioned'}), features, and APIs mentioned. Include relevant YouTube resources from the provided data.

REQUIRED JSON STRUCTURE:
{
  "categories": [
    {
      "title": "Category Name",
      "resources": [
        {
          "title": "Resource Title", 
          "type": "Documentation|Tutorial|Course|Guide|Interactive",
          "url": "https://example.com",
          "description": "Brief description of the resource",
          "difficulty": "Beginner|Intermediate|Advanced",
          "estimatedTime": "1-2 hours"
        }
      ]
    }
  ],
  "recommended": [
    {
      "title": "Resource Title",
      "type": "Resource Type", 
      "url": "https://example.com",
      "description": "Description",
      "difficulty": "All Levels|Beginner|Intermediate|Advanced",
      "estimatedTime": "Time estimate"
    }
  ]
}

IMPORTANT RULES:
1. Return ONLY valid JSON, no markdown or explanations
2. Generate 3-4 categories based on the project's tech stack
3. Each category should have 3-4 relevant resources
4. Include 2-3 recommended resources
5. Use real, working URLs for learning resources (use your own data brain for the webistes other than youtube data and use the provided YouTube resources from the provided data)
6. Match difficulty levels to the project complexity
7. Provide realistic time estimates
8. Focus on technologies: ${savedIdea.idea_data.techStack?.join(', ') || 'frontend, backend, databases, APIs'}
9. Include relevant YouTube videos from the provided YouTube resources data
10. Mix YouTube resources with other learning platforms (use your own data brain) for comprehensive learning

Generate comprehensive learning resources now:`
            }
          ],
          model: 'qwen/qwen3-32b',
          temperature: 0.7,
          max_completion_tokens: 4096,
          top_p: 1,
          stream: false,
          response_format: {"type": "json_object"},
          reasoning_effort: "none"
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      
      if (!content) {
        throw new Error('No content received from API');
      }

      // Parse the JSON response
      const learningResourcesJson = JSON.parse(content);
      setLearningResourcesData(learningResourcesJson);
      setLearningResourcesGenerated(true);
      setActiveTab('learning');
      
      toast({
        title: "Success!",
        description: "Learning resources generated successfully!",
      });
    } catch (error) {
      console.error('Error generating learning resources:', error);
      toast({
        title: "Error",
        description: "Failed to generate learning resources. Please try again.",
        variant: "destructive",
      });
    } finally {
      setGeneratingLearningResources(false);
    }
  };




  const handleArchitectureClick = () => {
    if (architectureGenerated) {
      // If architecture is already generated, switch to tab
      setActiveTab('architecture');
    } else if (!generatingArchitecture) {
      // Only start generation, don't switch tab yet
      generateArchitecture();
    }
  };

  const handleLearningResourcesClick = () => {
    if (learningResourcesGenerated) {
      // If learning resources are already generated, switch to tab
      setActiveTab('learning');
    } else if (!generatingLearningResources) {
      // Only start generation, don't switch tab yet
      generateLearningResources();
    }
  };

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-x-2 flex fixed top-[0.5rem] right-6 z-[50]">
          <NotificationBell />
          <UserMenu />
        </div>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="w-full bg-background border-b border-border" style={{
        paddingTop: '5px',
        position: 'fixed',
        top: '53px',
        marginLeft: '-2rem',
        marginRight: '-2rem',
        zIndex: '9'
        }}>
          <TabsList className="w-full justify-start bg-transparent h-auto p-0 space-x-8" style={{ paddingLeft: '2rem' }}>
            <TabsTrigger value="overview" className="bg-transparent border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent rounded-none px-0 pb-3 pt-2 data-[state=active]:shadow-none hover:border-muted-foreground transition-colors"
                >Overview</TabsTrigger>
            <button
              onClick={handleArchitectureClick}
              disabled={generatingArchitecture}
              className={`
                text-sm bg-transparent border-b-2 transition-colors flex items-center gap-2 px-0 pb-3 pt-2
                ${activeTab === 'architecture' 
                  ? 'border-foreground text-foreground' 
                  : 'border-transparent hover:border-muted-foreground text-muted-foreground hover:text-foreground'
                }
                ${generatingArchitecture ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              {generatingArchitecture ? (
                <>
                  <Loader className="h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : architectureGenerated ? (
                <>
                  {/*<Component className="h-4 w-4" />*/}
                  System Architecture
                </>
              ) : (
                <>
                  {/*<Component className="h-4 w-4" />*/}
                  System Architecture
                </>
              )}
            </button>

              <TabsTrigger value="chat" className="bg-transparent border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent rounded-none px-0 pb-3 pt-2 data-[state=active]:shadow-none hover:border-muted-foreground transition-colors"
                >Project Chat</TabsTrigger>

              <TabsTrigger value="interview" className="bg-transparent border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent rounded-none px-0 pb-3 pt-2 data-[state=active]:shadow-none hover:border-muted-foreground transition-colors"
                >AI Interview</TabsTrigger>
         
                
            <button
              onClick={handleLearningResourcesClick}
              disabled={generatingLearningResources}
              className={`
                text-sm bg-transparent border-b-2 transition-colors flex items-center gap-2 px-0 pb-3 pt-2
                ${activeTab === 'learning' 
                  ? 'border-foreground text-foreground' 
                  : 'border-transparent hover:border-muted-foreground text-muted-foreground hover:text-foreground'
                }
                ${generatingLearningResources ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              {generatingLearningResources ? (
                <>
                  <Loader className="h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : learningResourcesGenerated ? (
                <>
                 
                  Learning Resources
                </>
              ) : (
                <>
                
                  Learning Resources
                </>
              )}
            </button>
  </TabsList>
          
</div>
<div className="w-full py-8">
          <TabsContent value="overview" className="mt-0">
              <SavedProjectIdeaCard
              idhai={savedIdea.id}
              title={savedIdea.idea_data.title}
              description={savedIdea.idea_data.description}
              problem_solved={savedIdea.idea_data.problem_solved}
              core_features={savedIdea.idea_data.core_features || []}
              tech_stack={savedIdea.idea_data.techStack || []}
              free_apis={savedIdea.idea_data.free_apis || []}
              bonus_features={savedIdea.idea_data.bonus_features || []}
              theme_match_percent={savedIdea.idea_data.theme_match_percent || 0}
              project_prompt={savedIdea.idea_data.project_prompt || ''}
              complexity_level={savedIdea.idea_data.difficulty || 'Intermediate'}
              onDeleteClick={handleDeleteClick}
            />
          </TabsContent>

          <TabsContent value="architecture" forceMount className="mt-0">
            <div style={{ display: activeTab === 'architecture' ? 'block' : 'none' }}>
              <SystemArchitecture data={architectureData} isVisible={activeTab === 'architecture'} />
            </div>
          </TabsContent>

           <TabsContent value="chat" forceMount className="mt-0">
            <div style={{ display: activeTab === 'chat' ? 'block' : 'none' }}>
              <ProjectAIChat projectData={savedIdea?.idea_data} />
            </div>
          </TabsContent>

          <TabsContent value="interview" forceMount className="mt-0">
            <div style={{ display: activeTab === 'interview' ? 'block' : 'none' ,
        width: '-webkit-fill-available',
        height: '-webkit-fill-available',
        position: 'fixed',
        marginLeft: '-2rem',
        marginTop: '-1rem',
            }}>
              <AIInterviewPrep projectData={savedIdea?.idea_data} isVisible={activeTab === 'interview'} />
            </div>
          </TabsContent>

          <TabsContent value="learning" forceMount className="mt-0">
            <div style={{ display: activeTab === 'learning' ? 'block' : 'none' }}>
              <LearningResources data={learningResourcesData} isVisible={activeTab === 'learning'} />
            </div>
          </TabsContent>
</div>
        </Tabs>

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
      </DashboardLayout>
    </ProtectedRoute>
  );
};

export default SavedIdeaDetail;
