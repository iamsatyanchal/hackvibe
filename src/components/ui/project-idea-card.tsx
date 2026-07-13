
import React from 'react';
import { Badge } from './badge';
import { Button } from './button';
import { Star,Bolt, Zap, Code2, Copy, CheckCircle, Bookmark, Flag, Package, PackagePlus, Command } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { apiRequest } from '@/lib/api';
import { toast } from '@/hooks/use-toast';

interface ProjectIdeaCardProps {
  title: string;
  description: string;
  problem_solved: string;
  core_features: string[];
  tech_stack: string[];
  free_apis: Array<{
    name: string;
    purpose: string;
    link: string;
  }>;
  bonus_features: string[];
  theme_match_percent: number;
  project_prompt: string;
  complexity_level: 'Beginner' | 'Intermediate' | 'Advanced';
  onBookmark?: () => void; // Add callback for bookmark action
}

const ProjectIdeaCard: React.FC<ProjectIdeaCardProps> = React.memo(({
  title,
  description,
  problem_solved,
  core_features,
  tech_stack,
  free_apis,
  bonus_features,
  theme_match_percent,
  project_prompt,
  complexity_level,
  onBookmark
}) => {
  const [copied, setCopied] = React.useState(false);
  const [bookmarked, setBookmarked] = React.useState(false);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const bookmarkMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('User not authenticated');
      
      const ideaData = {
        title,
        description,
        techStack: tech_stack,
        difficulty: complexity_level,
        estimatedTime: 'Not specified',
        problem_solved,
        core_features,
        bonus_features,
        free_apis,
        theme_match_percent,
        project_prompt
      };

      await apiRequest('/saved-ideas', {
        method: 'POST',
        body: JSON.stringify({
          idea_data: ideaData,
        }),
      });
    },
    onSuccess: () => {
      setBookmarked(true);
      queryClient.invalidateQueries({ queryKey: ['savedIdeas', user?.id] });
      onBookmark?.(); // Call the callback to notify parent
      toast({
        title: "Success",
        description: "Idea bookmarked successfully!",
      });
    },
    onError: (error) => {
      console.error('Bookmark error:', error);
      toast({
        title: "Error",
        description: "Failed to bookmark idea. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getComplexityColor = (level: string) => {
    switch (level) {
      case 'Beginner': return 'bg-green-500 text-white';
      case 'Intermediate': return 'bg-yellow-500 text-white';
      case 'Advanced': return 'bg-red-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };
  
  const getMatchColor = (percent: number) => {
    if (percent >= 80) return 'text-green-600 dark:text-green-400';
    if (percent >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  
  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(project_prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleBookmark = () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please login to bookmark ideas.",
        variant: "destructive",
      });
      return;
    }
    
    if (!bookmarked) {
      bookmarkMutation.mutate();
    }
  };

  return (
    <div className="w-full text-foreground">
      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Side: Features & Stack */}
        <div className="md:col-span-2 space-y-6">
          <div>
          <h2 className="text-xl font-semibold">{title} ~ 
          <span className={`ml-2 font-bold ${getMatchColor(theme_match_percent)}`}>
            {theme_match_percent}% Matching
          </span>
            {/*  <Badge className={`text-xs pl-1 rounded-md ${getComplexityColor(complexity_level)}`}>
            {complexity_level}
          </Badge>*/}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        </div>
          {/* Problem Solved */}
          <div>
            <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
              <Bolt className="h-4 w-4" /> Problem Solved
            </h4>
            <p className="text-sm">{problem_solved}</p>
          </div>

          {/* Core Features */}
          <div>
            <h4 className="text-sm font-semibold mb-2 flex items-center gap-2"><Package className="h-4 w-4" />Core Features</h4>
            <ul className="space-y-2" style={{ paddingLeft: '0.395rem' }}>
              {core_features.map((feature, i) => (
                <li key={i} className="flex gap-2 items-start">
                  <div className="w-1.5 h-1.5 mt-2 rounded-full bg-primary"></div>
                  <span className="text-sm">{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Bonus Features */}
          {bonus_features.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold mb-2 flex items-center gap-2"><PackagePlus className="h-4 w-4" />Bonus Features</h4>
              <ul className="space-y-2" style={{ paddingLeft: '0.395rem' }}>
                {bonus_features.map((feature, i) => (
                  <li key={i} className="flex gap-2 items-start">
                    <div className="w-1.5 h-1.5 mt-2 rounded-full bg-primary"></div>
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Tech Stack */}
          <div>
            <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
              <Code2 className="h-4 w-4" /> Tech Stack
            </h4>
            <div className="flex flex-wrap gap-2">
              {tech_stack.map((tech, i) => (
               <Badge key={i} variant="outline" className="text-xs px-2 py-1 rounded-md flex items-center">
               <img
                 src={`https://api-point-search.vercel.app/icon/${
                   tech.includes("(e.g.")
                     ? tech.match(/\(e\.g\.,\s*([^)]+)/i)?.[1]?.split(',')[0].trim().split('/')[0].replace(/[.\s]/g, '').toLowerCase()
                     : tech.split('(')[0].split('/')[0].replace(/[.\s]/g, '').toLowerCase()
                 }`}
                 className="w-3.5 h-3.5 object-contain mr-1"
               />
               {tech}
             </Badge>
             
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Free APIs */}
        <div className="md:col-span-1 space-y-4">


 {/* Right: Copy, Bookmark, Report */}
        <div className="mt-1 flex flex-col gap-2.5 items-end w-full">
          <Button
            onClick={handleCopyPrompt}
            variant="default"
            className="w-full text-xs h-9"
          >
            {copied ? (
              <>
                <CheckCircle className="h-4 w-4 mr-1 text-green-500" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 mr-1" />
                Copy Prompt
              </>
            )}
          </Button>
          <div className="flex justify-between w-full gap-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full flex justify-center text-xs"
              onClick={handleBookmark}
              disabled={bookmarked || bookmarkMutation.isPending}
            >
              <Bookmark className={`h-4 w-4 mr-1 ${bookmarked ? 'fill-current' : ''}`} />
              {bookmarked ? 'Bookmarked' : bookmarkMutation.isPending ? 'Saving...' : 'Bookmark'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full flex justify-center text-xs"
            >
              <Flag className="h-4 w-4 mr-1 text-red-500" />
              Report
            </Button>
          </div>
        </div>
          
          <h4 className="text-sm font-semibold mb-2 flex items-center gap-2"><Command className="h-4 w-4" />List of Free APIs</h4>
          {free_apis.map((api, index) => (
 <a
    key={index}
    href={api.link}
    target="_blank"
    rel="noopener noreferrer"
    className="bg-muted p-4 rounded-md block"
  >
    <div className="flex justify-between items-center">
      <div>
        <p className="items-center flex text-sm font-medium mb-1">
        <img src={`https://www.google.com/s2/favicons?sz=128&domain=${api.link}`} className="w-4 h-4 object-contain mr-2" />
        {api.name}</p>
        <p className="text-xs text-muted-foreground">
          {api.purpose.split('(https')[0]}
        </p>
      </div>
    </div>
  </a>
))}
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
});

export default ProjectIdeaCard;
