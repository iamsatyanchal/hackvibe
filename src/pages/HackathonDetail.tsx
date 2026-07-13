
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from "rehype-raw";
import DashboardLayout from '../components/layout/DashboardLayout';
import UserMenu from '../components/auth/UserMenu';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Calendar, MapPin, Users, Trophy, Clock, ExternalLink, Lightbulb, Loader, Star, StarOff, WifiPen, Wifi } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Skeleton } from '../components/ui/skeleton';
import GenerateIdeasLoading from '../components/ui/generate-ideas-loading';
import ProjectIdeaCard from '../components/ui/project-idea-card';
import { apiRequest } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import NotificationBell from '../components/ui/notification-bell';
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes';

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
  registration_deadline: string;
  //prizes: Prize[];
  judges: Judge[];
  schedule: ScheduleItem[];
  tech_stacks: string[];
  requirements: string[];
  rules: string[];
  faqs: FAQ[];
  prize: string;
}

// interface Prize {
//   position: string;
//   amount: string;
//   description: string;
//   sponsor?: string;
// }

interface Judge {
  name: string;
  title: string;
  company: string;
  image: string;
  bio: string;
  expertise: string[];
}

interface ScheduleItem {
  time: string;
  date: string;
  title: string;
  description: string;
  type: 'registration' | 'workshop' | 'presentation' | 'judging' | 'announcement';
}

interface FAQ {
  question: string;
  answer: string;
}

const HackathonDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();
  const [hackathon, setHackathon] = useState<Hackathon | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [projectIdeas, setProjectIdeas] = useState<any[]>([]);
  const [generatingIdeas, setGeneratingIdeas] = useState(false);
  const [ideasGenerated, setIdeasGenerated] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [hasBookmarkedAny, setHasBookmarkedAny] = useState(false);

  // Add unsaved changes protection
  const { showConfirmDialog, shouldBlockNavigation, ConfirmDialog } = useUnsavedChanges({
    hasUnsavedIdeas: ideasGenerated && projectIdeas.length > 0,
    hasBookmarkedAny,
    onNavigateAway: () => {
      // Reset states when navigating away
      setProjectIdeas([]);
      setIdeasGenerated(false);
      setHasBookmarkedAny(false);
    }
  });

  // Debug useEffect
  useEffect(() => {
    console.log('🐛 HackathonDetail Debug:', {
      ideasGenerated,
      projectIdeasLength: projectIdeas.length,
      hasBookmarkedAny,
      hasUnsavedIdeas: ideasGenerated && projectIdeas.length > 0,
      shouldBlock: shouldBlockNavigation()
    });
  }, [ideasGenerated, projectIdeas.length, hasBookmarkedAny, shouldBlockNavigation]);

  // Override navigation functions to show dialog
  const navigateWithConfirmation = (path: string) => {
    if (shouldBlockNavigation()) {
      showConfirmDialog(path);
    } else {
      navigate(path);
    }
  };

  useEffect(() => {
    const fetchHackathonData = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        console.log('Fetching hackathon with ID:', id);

        // Fetch the hackathon data with all JSONB columns
        const hackathonData = await apiRequest<any>(`/hackathons/${id}`);

        if (!hackathonData) {
          console.log('No hackathon found with ID:', id);
          setLoading(false);
          return;
        }

        console.log('Hackathon data:', hackathonData);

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

        // Transform the data to match our interface
        const transformedHackathon: Hackathon = {
          id: hackathonData.id,
          name: hackathonData.name,
          description: hackathonData.description || '',
          image: hackathonData.image || `https://api.dicebear.com/9.x/shapes/svg?seed=${hackathonData.id}`,
          start_date: hackathonData.start_date,
          end_date: hackathonData.end_date,
          location: hackathonData.location,
          status: calculateStatus(hackathonData.start_date, hackathonData.end_date),
          participants: hackathonData.participants || 0,
          max_participants: hackathonData.max_participants || 0,
          website: hackathonData.website,
          registration_deadline: hackathonData.registration_deadline || hackathonData.start_date,
          tech_stacks: hackathonData.tech_stacks || [],
          requirements: hackathonData.requirements || [],
          rules: hackathonData.rules || [],
          prize: hackathonData.prizes || "",
          judges: Array.isArray(hackathonData.judges) ? hackathonData.judges as unknown as Judge[] : [],
          schedule: Array.isArray(hackathonData.schedule) ? hackathonData.schedule as unknown as ScheduleItem[] : [],
          faqs: Array.isArray(hackathonData.faqs) ? hackathonData.faqs as unknown as FAQ[] : [],
        };

        console.log('Transformed hackathron:', transformedHackathon);
        setHackathon(transformedHackathon);

        // Check if user is already tracking this hackathon
        await checkTrackingStatus(id);

        // Update the URL to include hackathon title as query parameter for breadcrumb
        if (!searchParams.get('title')) {
          setSearchParams({ title: transformedHackathon.name });
        }
      } catch (error) {
        console.error('Unexpected error fetching hackathon data:', error);
        toast({
          title: "Error",
          description: "An unexpected error occurred while loading hackathon details",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchHackathonData();
  }, [id, toast, searchParams, setSearchParams]);

  const checkTrackingStatus = async (hackathonId: string) => {
    try {
      const data = await apiRequest<{ isTracking: boolean }>(`/registrations/${hackathonId}/status`);
      setIsTracking(!!data?.isTracking);
    } catch (error) {
      console.error('Error checking tracking status:', error);
    }
  };

  const handleTrackToggle = async () => {
    if (!hackathon) return;

    setTrackingLoading(true);
    try {
      const data = await apiRequest<{ isTracking: boolean }>(`/registrations/${hackathon.id}/toggle`, {
        method: 'POST',
      });

      setIsTracking(!!data?.isTracking);
      toast({
        title: 'Success',
        description: data?.isTracking
          ? 'Hackathon tracked successfully'
          : 'Hackathon untracked successfully',
      });
    } catch (error) {
      console.error('Error toggling tracking:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setTrackingLoading(false);
    }
  };

  const generateProjectIdeas = async () => {
    if (!hackathon || generatingIdeas || ideasGenerated) return;

    setGeneratingIdeas(true);
    
    try {
      console.log('Generating project ideas for:', hackathon.name);
      
      const response = await fetch('https://back-milena-api-point-871c15b3.koyeb.app/generateidea', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          detailes: hackathon.description
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate ideas');
      }

      const ideas = await response.json();
      console.log('Generated ideas:', ideas);
      
      setProjectIdeas(ideas);
      setIdeasGenerated(true);
      
     // Switch to generate-ideas tab AFTER ideas are generated successfully
      setActiveTab('generate-ideas');
      toast({
        title: "Success!",
        description: "Project ideas generated successfully!",
      });
    } catch (error) {
      console.error('Error generating ideas:', error);
      toast({
        title: "Error",
        description: "Failed to generate project ideas. Please try again.",
        variant: "destructive",
      });
    } finally {
      setGeneratingIdeas(false);
    }
  };

  const handleGenerateIdeasClick = () => {
    if (ideasGenerated) {
      // If ideas are already generated, then switch to tab
      setActiveTab('generate-ideas');
    } else if (!generatingIdeas) {
      // Just start generation, DON'T switch tabs
      generateProjectIdeas();
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500 text-white';
      case 'upcoming':
        return 'bg-blue-500 text-white';
      case 'completed':
        return 'bg-gray-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const getTabTriggerContent = () => {
    if (generatingIdeas) {
      return (
        <>
          <Loader className="h-4 w-4 animate-spin" />
          Generating...
        </>
      );
    }
    
    if (ideasGenerated) {
      return (
        <>
          <Lightbulb className="h-4 w-4" />
          Generated Ideas
        </>
      );
    }
    
    return (
      <>
        <Lightbulb className="h-4 w-4" />
        Generate Ideas
      </>
    );
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <DashboardLayout>
          <div className="space-x-2 flex fixed top-[0.5rem] right-6 z-[50]">
          <NotificationBell />
          <UserMenu />
        </div>
          <div className="space-y-0 overflow-hidden">
            {/* Header Section Skeleton */}
            <div className="bg-card rounded-lg mb-6">
              <div className="flex flex-col lg:flex-row gap-8">
                <div className="flex-shrink-0">
                  <Skeleton className="w-32 h-32 rounded-lg" />
                </div>
                
                <div className="flex-1 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="space-y-3">
                      <Skeleton className="h-8 w-80" />
                      
                      <div className="flex flex-col gap-2" style={{ marginTop: '0.5rem'}}>
                         <div className="flex items-center gap-1">
                          <Skeleton className="h-5 w-60" />
                        </div>
                        <div className="flex items-center gap-1">
                          <Skeleton className="h-5 w-32" />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2" style={{ marginTop: '0.495rem'}}>
                        <Skeleton className="h-6 w-16 rounded-md" />
                        <Skeleton className="h-6 w-20 rounded-md" />
                        <Skeleton className="h-6 w-14 rounded-md" />
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end gap-3">
                      <Skeleton className="h-6 w-20 rounded" />
                      
                      <div className="flex gap-3">
                        <Skeleton className="h-10 w-[121px] rounded-md" />
                        <Skeleton className="h-10 w-[145px] rounded-md" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs Section Skeleton */}
            <div className="bg-background border-b border-border" style={{
        paddingTop: '5px',
        position: 'sticky',
        top: '53px',
        marginLeft: '-2rem',
        marginRight: '-2rem',
        zIndex: '9'
        }}>
              <div className="w-full justify-start bg-transparent h-auto p-0 space-x-8" style={{
    paddingLeft: '2rem'
    }}>
                <div className="flex gap-8 pb-3 pt-2">
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-6 w-12" />
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-6 w-14" />
                </div>
              </div>
            </div>

            {/* Content Skeleton */}
            <div className="w-full py-8">
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-4">
                    <Skeleton className="h-4 w-[70%]" />
                    <Skeleton className="h-4 w-[60%]" />
                    <Skeleton className="h-4 w-[85%]" />
                    <Skeleton className="h-4 w-[95%]" />
                    <Skeleton className="h-4 w-[80%]" />
                     <Skeleton className="h-4 w-[90%]" />
                     <Skeleton className="h-4 w-[68%]" />
                     <Skeleton className="h-4 w-[80%]" />
                    <Skeleton className="h-4 w-[75%]" />
                    <Skeleton className="h-4 w-[89%]" />
                    <Skeleton className="h-4 w-[95%]" />
                  </div>
                  
                  <div className="space-y-4">
                    <Skeleton className="h-6 w-40" />
                    <div className="space-y-3">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="p-3 bg-muted rounded-lg space-y-2">
                          <Skeleton className="h-3 w-full" />
                          <Skeleton className="h-3 w-[85%]" />
                        </div>
                      ))}
                    </div>

                    <Skeleton className="h-5 w-32 mt-8" />
                    <div className="space-y-3">
                      {[...Array(2)].map((_, i) => (
                        <div key={i} className="p-3 bg-muted rounded-lg space-y-2">
                          <Skeleton className="h-3 w-full" />
                          <Skeleton className="h-3 w-[75%]" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  if (!hackathon) {
    return (
      <ProtectedRoute>
        <DashboardLayout>
        <div className="space-x-2 flex fixed top-[0.5rem] right-6 z-[50]">
          <NotificationBell />
          <UserMenu />
        </div>
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-foreground mb-4">Hackathon Not Found</h2>
            <p className="text-muted-foreground">The hackathon you're looking for doesn't exist.</p>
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
        <div className="space-y-0">
          {/* Header Section */}
          <div className="bg-card rounded-lg mb-6">
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="flex-shrink-0">
                <img
                  src={hackathon.image}
                  alt={hackathon.name}
                  className="w-32 h-32 rounded-lg object-cover border-2 border-border"
                />
              </div>
              
              <div className="flex-1 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="space-y-3">
                    <h1 className="text-3xl font-bold text-foreground">
                      {hackathon.name.length > 35 ? hackathon.name.slice(0, 33) + "..": hackathon.name}
                      </h1>
                    
                    <div className="flex flex-col gap-1.5 text-muted-foreground" style={{ marginTop: '0.35rem'}}>
                       <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {formatDate(hackathon.start_date)} - {formatDate(hackathon.end_date)}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {hackathon.location}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2" style={{ marginTop: '0.45rem'}}>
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
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end gap-3">
                    <Badge className={getStatusColor(hackathon.status)}>
                      {hackathon.status.toUpperCase()}
                    </Badge>
                    
                    <div className="flex flex-col gap-3">
                      {/* Button Row */}
                      <div className="flex gap-3">
                        {hackathon.website && (
                           <a
    href={hackathon.website}
    target="_blank"
    rel="noopener noreferrer"
  >
                          <Button variant="outline" className="gap-2">
                            <ExternalLink className="h-4 w-4" />
                            Visit Website
                          </Button>
                            </a>
                        )}
                        <Button 
                          className={isTracking 
                            ? "gap-2 border border-border bg-transparent text-foreground hover:bg-muted/50" 
                            : "gap-2 bg-foreground text-background hover:bg-foreground/90"
                          }
                          onClick={handleTrackToggle}
                          disabled={trackingLoading}
                          variant={isTracking ? "outline" : "default"}
                        >
                          {trackingLoading ? (
                            <>
                              <Loader className="h-3.5 w-3.5 animate-spin" />
                              {isTracking ? 'Track Now' : 'Tracking'}
                            </>
                          ) : (
                            <>
                              {isTracking ? <Wifi className="h-3.5 h3.5" /> : <WifiPen className="h-4 w-4" />}
                              {isTracking ? 'Tracking' : 'Track Now'}
                            </>
                          )}
                        </Button>
                      </div>
                      <p className="text-sm text-muted-foreground text-center">
                        {isTracking 
  ? 'Tracking this exciting hackathon event :)' 
  : 'Already registered? Let’s start tracking!'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs Section */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="bg-background border-b border-border" style={{
        paddingTop: '5px',
        position: 'sticky',
        top: '53px',
        marginLeft: '-2rem',
        marginRight: '-2rem',
        zIndex: '9'
        }}>
              <TabsList className="w-full justify-start bg-transparent h-auto p-0 space-x-8" style={{
    paddingLeft: '2rem'
    }}>
                <TabsTrigger 
                  value="overview" 
                  className="bg-transparent border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent rounded-none px-0 pb-3 pt-2 data-[state=active]:shadow-none hover:border-muted-foreground transition-colors"
                >
                  Overview
                </TabsTrigger>
                <TabsTrigger 
                  value="prizes" 
                  className="bg-transparent border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent rounded-none px-0 pb-3 pt-2 data-[state=active]:shadow-none hover:border-muted-foreground transition-colors"
                >
                  Prizes
                </TabsTrigger>
                <TabsTrigger 
                  value="schedule" 
                  className="bg-transparent border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent rounded-none px-0 pb-3 pt-2 data-[state=active]:shadow-none hover:border-muted-foreground transition-colors"
                >
                  Schedule
                </TabsTrigger>
                {hackathon.judges.length > 0 && (
                <TabsTrigger 
                  value="judges" 
                  className="bg-transparent border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent rounded-none px-0 pb-3 pt-2 data-[state=active]:shadow-none hover:border-muted-foreground transition-colors"
                >
                  Judges
                </TabsTrigger>)}

<button
  onClick={handleGenerateIdeasClick}
  disabled={generatingIdeas}
  className={`
    text-sm bg-transparent border-b-2 transition-colors flex items-center gap-2 px-0 pb-3 pt-2
    ${activeTab === 'generate-ideas' 
      ? 'border-foreground text-foreground' 
      : 'border-transparent hover:border-muted-foreground text-muted-foreground hover:text-foreground'
    }
    ${generatingIdeas ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
  `}
>
  {getTabTriggerContent()}
</button>
                
          </TabsList>
            </div>

            <div className="w-full py-8">
              <TabsContent value="overview" className="mt-0">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2">
                      <div className="text-[0.9rem] markdown-body prose prose-gray dark:prose-invert max-w-none">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{hackathon.description}</ReactMarkdown>
                      </div>
                    </div>
                    
                    <div>
                    {hackathon.rules.length > 0 && (
                      <>
                      <h2 className="text-xl font-semibold text-foreground mb-4">Rules & Guidelines</h2>
                      <div className="space-y-3">
                        {hackathon.rules.map((rule, index) => (
                          <div key={index} className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                            <div className="w-2 h-2 bg-foreground rounded-full mt-2 flex-shrink-0"></div>
                            <p className="text-sm text-foreground">{rule}</p>
                          </div>
                        ))}
                      </div>
                      </>
                      )}
                      { hackathon.requirements.length > 0 && (
                      <><h3 className="text-lg font-semibold text-foreground mt-8 mb-4">Requirements</h3>
                      <div className="space-y-3">
                        {hackathon.requirements.map((req, index) => (
                          <div key={index} className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                            <div className="w-2 h-2 bg-foreground rounded-full mt-2 flex-shrink-0"></div>
                            <p className="text-sm text-foreground">{req}</p>
                          </div>
                        ))}
                      </div>
                      </>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="prizes" className="mt-0">
                <div className="grid grid-cols-1 md:grid-cols-5" style={{marginTop: '-1rem'}}>
                <div className="col-span-4 text-[0.9rem] markdown-body prose prose-gray dark:prose-invert max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} skipHtml={false}>{hackathon.prize}</ReactMarkdown>
                </div>
                  {/* {hackathon.prizes.map((prize, index) => (
                    <Card key={index}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="flex items-center gap-2">
                            <Trophy className="h-5 w-5 text-yellow-500" />
                            {prize.position}
                          </CardTitle>
                          <Badge variant="outline">{prize.amount}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-foreground mb-2">{prize.description}</p>
                        {prize.sponsor && (
                          <p className="text-sm text-muted-foreground">
                            Sponsored by {prize.sponsor}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))} */}
                </div>
              </TabsContent>

              <TabsContent value="schedule" className="mt-0">
                <div className="">
                  {hackathon.schedule.map((item, index) => (
                    <div key={index} className="flex gap-x-4">
                      {/* Left Time Column */}
                      <div className="inline-table min-w-14 text-end pt-1">
                        <div>
                          <span className="text-xs text-muted-foreground">{item.date}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">{item.time}</span>
                      </div>

                      {/* Timeline Icon */}
                      <div className="relative last:after:hidden after:absolute after:top-7 after:bottom-0 after:left-1.5 after:w-px after:bg-muted">
                        <div className="relative size-4 rounded-full bg-muted-foreground mt-1.5 opacity-50 ml-[-1.5px]"></div>
                      </div>

                      {/* Right Content */}
                      <div className="flex-1 pb-8 pt-0.5">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-foreground">{item.title}</h3>
                          <Badge variant="outline" className="text-xs">{item.type}</Badge>
                        </div>
                        <p className="text-sm text-foreground">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
{hackathon.judges.length > 0 && (
              <TabsContent value="judges" className="mt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {hackathon.judges.map((judge, index) => (
                    <Card key={index}>
                      <CardContent className="p-6">
                        <div className="text-center mb-4">
                          <img
                            src={judge.image}
                            alt={judge.name}
                            className="w-20 h-20 rounded-full mx-auto mb-3 border-2 border-border"
                          />
                          <h3 className="font-semibold text-foreground">{judge.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            {judge.title} at {judge.company}
                          </p>
                        </div>
                        <p className="text-sm text-foreground mb-3">{judge.bio}</p>
                        <div className="flex flex-wrap gap-1">
                          {judge.expertise.map((skill, skillIndex) => (
                            <Badge key={skillIndex} variant="outline" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
)}
              <TabsContent value="generate-ideas" className="mt-0">
                {ideasGenerated && projectIdeas.length > 0 ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-6">
                      {projectIdeas.map((idea, index) => (
                        <ProjectIdeaCard
                          key={index}
                          title={idea.title}
                          description={idea.description}
                          problem_solved={idea.problem_solved}
                          core_features={idea.core_features || []}
                          tech_stack={idea.tech_stack || []}
                          free_apis={idea.free_apis || []}
                          bonus_features={idea.bonus_features || []}
                          theme_match_percent={idea.theme_match_percent || 0}
                          project_prompt={idea.project_prompt || ''}
                          complexity_level={idea.complexity_level || 'Intermediate'}
                          onBookmark={() => setHasBookmarkedAny(true)}
                        />
                      ))}
                    </div>
                    
          
                    <div className="flex items-center flex-wrap justify-between gap-7 px-6 md:px-16 pt-[2rem] rounded-xl mt-10 mb-8">
  {/* Text Section */}
  <div className="flex flex-col gap-2 max-w-xl">
    <h2 className="text-foreground text-2xl md:text-3xl font-semibold">
      Didn't like the generated project ideas?
    </h2>
    <p className="text-muted-foreground text-lg md:text-xl font-medium">
      Click below to generate a fresh batch.
    </p>
  </div>

  {/* Button */}
  <button
    type="button"
    onClick={() => {
                          setIdeasGenerated(false);
                          generateProjectIdeas();
                        }}
    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 px-6 py-3 bg-foreground text-background hover:bg-foreground/90"
  >
    Generate Again
  </button>
</div>

                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Lightbulb className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-foreground mb-2">
                      Ready to Generate Ideas?
                    </h3>
                    <p className="text-muted-foreground mb-6">
                      Click the button below to generate AI-powered project ideas for this hackathon
                    </p>
                    <Button 
                      onClick={generateProjectIdeas}
                      className="bg-foreground text-background hover:bg-foreground/90"
                    >
                      <Lightbulb className="h-4 w-4 mr-2" />
                      Generate Project Ideas
                    </Button>
                  </div>
                )}
              </TabsContent>
            </div>
          </Tabs>
        </div>
        <ConfirmDialog />
        
        {/* Debug panel - remove in production */}
        {process.env.NODE_ENV === 'development' && (
          <div className="fixed bottom-4 right-4 bg-red-500 text-white p-2 rounded text-xs z-50">
            <div>Ideas: {projectIdeas.length}</div>
            <div>Generated: {ideasGenerated ? 'Yes' : 'No'}</div>
            <div>Bookmarked: {hasBookmarkedAny ? 'Yes' : 'No'}</div>
            <div>Should Block: {shouldBlockNavigation() ? 'Yes' : 'No'}</div>
          </div>
        )}
      </DashboardLayout>
    </ProtectedRoute>
  );
};

export default HackathonDetail;
