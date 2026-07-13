
import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Copy, Trash2, CheckCircle, ClipboardList, ClipboardCheck, ChevronsUpDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from '@/components/ui/pagination';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';
import { useNavigate } from 'react-router-dom';
import { SavedIdeaData } from '@/types/saved-ideas';

interface SavedIdea {
  id: string;
  idea_data: SavedIdeaData;
  created_at: string;
  hackathon_id?: string;
}

interface SavedIdeasTableProps {
  ideas: SavedIdea[];
  onDeleteClick: (ideaId: string) => void;
}

type SortField = 'title' | 'theme_match_percent' | 'difficulty' | 'apis' | 'created_at';
type SortOrder = 'asc' | 'desc';

const SavedIdeasTable: React.FC<SavedIdeasTableProps> = ({ ideas, onDeleteClick }) => {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [copiedPrompts, setCopiedPrompts] = useState<Set<string>>(new Set());
  const [sortField, setSortField] = useState<SortField>('created_at');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const navigate = useNavigate();
  const itemsPerPage = 10;

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const getSortedIdeas = () => {
    return [...ideas].sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (sortField) {
        case 'created_at':
          aValue = new Date(a.created_at).getTime();
          bValue = new Date(b.created_at).getTime();
          break;
        case 'title':
          aValue = a.idea_data.title.toLowerCase();
          bValue = b.idea_data.title.toLowerCase();
          break;
        case 'theme_match_percent':
          aValue = a.idea_data.theme_match_percent || 0;
          bValue = b.idea_data.theme_match_percent || 0;
          break;
        case 'difficulty':
          const difficultyOrder = { 'Beginner': 1, 'Intermediate': 2, 'Advanced': 3, 'Expert': 4 };
          aValue = difficultyOrder[a.idea_data.difficulty as keyof typeof difficultyOrder] || 2;
          bValue = difficultyOrder[b.idea_data.difficulty as keyof typeof difficultyOrder] || 2;
          break;
        case 'apis':
          aValue = a.idea_data.free_apis?.length || 0;
          bValue = b.idea_data.free_apis?.length || 0;
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  };

  const sortedIdeas = getSortedIdeas();
  const totalPages = Math.ceil(sortedIdeas.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentIdeas = sortedIdeas.slice(startIndex, endIndex);

  const toggleRowExpansion = (ideaId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(ideaId)) {
      newExpanded.delete(ideaId);
    } else {
      newExpanded.add(ideaId);
    }
    setExpandedRows(newExpanded);
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ChevronsUpDown className="h-3.5 w-3.5 ml-2 opacity-50" />;
    }
    return sortOrder === 'asc' ? 
      <ChevronUp className="h-3.5 w-3.5 ml-2" /> : 
      <ChevronDown className="h-3.5 w-3.5 ml-2" />;
  };

  /* const getMatchColor = (percent: number) => {
    if (percent >= 80) return 'text-green-600 dark:text-green-400';
    if (percent >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getComplexityColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'beginner':
        return 'text-green-600 dark:text-green-400';
      case 'intermediate':
        return 'text-yellow-600 dark:text-yellow-400';
      case 'advanced':
        return 'text-orange-600 dark:text-orange-400';
      case 'expert':
        return 'text-red-600 dark:text-red-400';
      default:
        return 'text-muted-foreground';
    }
  }; */

 /* const formatTechStack = (techStack: string[]) => {
    const cleanedStack = techStack.map(tech => {
      const parenIndex = tech.indexOf('(');
      return parenIndex > 0 ? tech.substring(0, parenIndex).trim() : tech;
    });
    
    const joined = cleanedStack.join(', ');
    return joined.length > 50 ? joined.substring(0, 47) + '...' : joined;
  };*/

  const formatTechStack = (techStack: string[]) => {
    const cleanedStack = techStack.map((tech, index) => {
      let cleanedName = tech;

      // Step 1: If "(e.g." exists, extract first example from inside brackets
      const egMatch = cleanedName.match(/\(e\.g\.,\s*([^)]+)/i);
      if (egMatch && egMatch[1]) {
        // Take first item before comma
        cleanedName = egMatch[1].split(',')[0].trim();
      } else {
        // Step 2: Remove everything after '('
        cleanedName = cleanedName.split('(')[0].trim();
      }
  
      // Step 3: Remove everything after '/' if any
      cleanedName = cleanedName.split('/')[0].trim();
  
      // Step 4: Remove dots and spaces
      cleanedName = cleanedName.replace(/[.\s]/g, '');
  
      // Step 5: Lowercase it
      cleanedName = cleanedName.toLowerCase();

      return (
        <img
          key={index}
          src={`https://api-point-search.vercel.app/icon/${cleanedName}`}
          alt={tech}
          className="w-4 h-4 object-contain mr-1"
        />
      );
    });
  
    return (
      <div className="ml-1 flex items-center">
        {cleanedStack}
      </div>
    );
  };
  

  const truncateTitle = (title: string, maxLength: number = 55) => {
    return title.length > maxLength ? title.substring(0, maxLength) + '...' : title;
  };

  const handleCopyPrompt = async (prompt: string, ideaId: string) => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopiedPrompts(prev => new Set([...prev, ideaId]));
      setTimeout(() => {
        setCopiedPrompts(prev => {
          const newSet = new Set(prev);
          newSet.delete(ideaId);
          return newSet;
        });
      }, 2500);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };
  

  const handleRowClick = (idea: SavedIdea) => {
    const encodedTitle = encodeURIComponent(idea.idea_data.title);
    navigate(`/saved/${encodedTitle}`);
  };

  const generatePageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push('ellipsis');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('ellipsis');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push('ellipsis');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('ellipsis');
        pages.push(totalPages);
      }
    }
    
    return pages;
  };

  return (
    <TooltipProvider>
      <div className="space-y-4">
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-10 p-2.5"></TableHead>
                <TableHead 
                  className="min-w-[200px] p-2.5 cursor-pointer" 
                  onClick={() => handleSort('title')}
                >
                  <div className="flex items-center text-sm font-medium">
                    Idea Name
                    {getSortIcon('title')}
                  </div>
                </TableHead>
                <TableHead 
                  className="w-[7.2rem] p-2.5 cursor-pointer" 
                  onClick={() => handleSort('created_at')}
                >
                  <div className="flex items-center text-sm font-medium">
                    Created At
                    {getSortIcon('created_at')}
                  </div>
                </TableHead>
                <TableHead 
                  className="w-28 p-2.5 cursor-pointer" 
                  onClick={() => handleSort('difficulty')}
                >
                  <div className="flex items-center text-sm">
                    Level
                    {getSortIcon('difficulty')}
                  </div>
                </TableHead>
                <TableHead className="w-[160px] p-3 text-sm">Tech Stack</TableHead>
                <TableHead 
                  className="w-20 p-2.5 cursor-pointer" 
                  onClick={() => handleSort('apis')}
                >
                  <div className="flex items-center text-sm">
                    APIs
                    {getSortIcon('apis')}
                  </div>
                </TableHead>
                <TableHead className="w-32 p-2.5 text-sm font-medium text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentIdeas.map((idea) => (
                <React.Fragment key={idea.id}>
                  <TableRow 
                    className="cursor-pointer hover:bg-muted/50" 
                    onClick={() => handleRowClick(idea)}
                  >
                    <TableCell className="p-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleRowExpansion(idea.id);
                        }}
                        className="h-6 w-6 p-0"
                      >
                        {expandedRows.has(idea.id) ? (
                          <ChevronDown className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" />
                        )}
                      </Button>
                    </TableCell>
                   
                    <TableCell className="font p-2 max-w-[200px] text-sm">
                      <div className="truncate">
                        {truncateTitle(idea.idea_data.title)}
                      </div>
                    </TableCell>
                    <TableCell className="font p-2 max-w-30 text-sm text-foreground">
                      {new Date(idea.created_at).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                      })}
                    </TableCell>
                    <TableCell className="p-2">
                      <span className="text-sm font text-foreground">
                        {idea.idea_data.difficulty || 'Intermediate'}
                      </span>
                    </TableCell>
                    <TableCell className="p-2 max-w-[160px]">
                      <div className="text-sm text-foreground truncate">
                        {formatTechStack(idea.idea_data.techStack || [])}
                      </div>
                    </TableCell>
                    <TableCell className="p-2">
                      <span className="text-sm text-foreground">
                        {idea.idea_data.free_apis?.length || 0} free
                      </span>
                    </TableCell>
                    <TableCell className="p-2">
                      <div className="flex gap-1 items-center justify-center">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopyPrompt(idea.idea_data.project_prompt || '', idea.id);
                              }}
                              className="h-8 w-8 p-0"
                              style={{ borderRadius: '999px' }}
                            >
                              {copiedPrompts.has(idea.id) ? (
                                <ClipboardCheck className="h-4 w-4 text-green-500" />
                              ) : (
                                <ClipboardList className="h-4 w-4" />
                              )}
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Copy Prompt</p>
                          </TooltipContent>
                        </Tooltip>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteClick(idea.id);
                          }}
                          style={{ borderRadius: '999px' }}
                          className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                  {expandedRows.has(idea.id) && (
                    <TableRow>
                      <TableCell colSpan={8} className="bg-muted/30 p-3 pr-4 pl-4">
                        <div className="py-1">
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {idea.idea_data.description}
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </div>

        {totalPages > 1 && (
          <div className="flex justify-between items-center">
            <div className="text-sm text-muted-foreground" style={{ 
    width: '-webkit-fill-available'
          }}>
              Showing {startIndex + 1}-{Math.min(endIndex, ideas.length)} of {ideas.length} ideas
            </div>
            <Pagination className="justify-end">
              <PaginationContent style={{
    listStyleType: 'none' }}>
                <PaginationItem>
                  <PaginationPrevious 
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                  />
                </PaginationItem>
                
                {generatePageNumbers().map((page, index) => (
                  <PaginationItem key={index}>
                    {page === 'ellipsis' ? (
                      <PaginationEllipsis />
                    ) : (
                      <PaginationLink
                        onClick={() => setCurrentPage(page as number)}
                        isActive={currentPage === page}
                        className="cursor-pointer"
                      >
                        {page}
                      </PaginationLink>
                    )}
                  </PaginationItem>
                ))}
                
                <PaginationItem>
                  <PaginationNext 
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
};

export default SavedIdeasTable;
