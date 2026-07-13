import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import UserMenu from '../components/auth/UserMenu';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes';
import Comder from './comder.svg?react';
import TechBabu from './techbabu.svg?react';
import SystemHehe from './systemhehe.svg?react';
import { 
  Globe, 
  Smartphone, 
  Sparkles,
  Cpu, 
  Link2, 
  Brain, 
  Zap,
  CheckCircle,
  ChevronRight,
  Lightbulb,
  MoveRight,
  Clock,
  Users,
  Code,
  Loader,
  ChevronLeft,
  Monitor,
  Gamepad2,
  ArrowLeft,
  ArrowRight
} from 'lucide-react';
import NotificationBell from '../components/ui/notification-bell';
import ProjectIdeaCard from '../components/ui/project-idea-card';
import GenerateIdeasLoading from '../components/ui/generate-ideas-loading';
import { useToast } from '@/hooks/use-toast';
import { FixedSizeList as List } from 'react-window';

const GenerateIdeas = () => {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [hasBookmarkedAny, setHasBookmarkedAny] = useState(false);
  
  // Update default techPreferences to use the new object structure
  const [formData, setFormData] = useState({
    projectDescription: '',
    hackathonUrl: '',
    projectType: '',
    complexityLevel: 'Advanced',
    projectDuration: '1 week',
    teamSize: '1',
    techPreferences: [
      { name: 'React', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.png' },
      { name: 'Express.js', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/express/express-original.png' },
      { name: 'MongoDB', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mongodb/mongodb-original.png' },
    ], // React, Express.js, MongoDB
    customTech: ''
  });
  
  const [projectIdeas, setProjectIdeas] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [hackathonData, setHackathonData] = useState('');
  // Remove isGenerated state, use isGenerating and projectIdeas only

  // Add unsaved changes protection
  const { showConfirmDialog, shouldBlockNavigation, ConfirmDialog } = useUnsavedChanges({
    hasUnsavedIdeas: currentStep === 4 && !isGenerating && projectIdeas.length > 0,
    hasBookmarkedAny,
    onNavigateAway: () => {
      // Reset states when navigating away
      setProjectIdeas([]);
      setCurrentStep(1);
      setHasBookmarkedAny(false);
    }
  });

  // Debug useEffect
  useEffect(() => {
    console.log('🐛 GenerateIdeas Debug:', {
      currentStep,
      isGenerating,
      projectIdeasLength: projectIdeas.length,
      hasBookmarkedAny,
      hasUnsavedIdeas: currentStep === 4 && !isGenerating && projectIdeas.length > 0,
      shouldBlock: shouldBlockNavigation()
    });
  }, [currentStep, isGenerating, projectIdeas.length, hasBookmarkedAny, shouldBlockNavigation]);

  const steps = [
    { number: 1, title: 'Project Details', description: 'Tell us about your project idea' },
    { number: 2, title: 'Project Configuration', description: 'Choose type, complexity & team details' },
    { number: 3, title: 'Technology Preferences', description: 'Select your preferred tech stack' },
    { number: 4, title: 'Generate Ideas', description: 'Get AI-powered project suggestions' }
  ];

 
const projectTypes = [
  { id: 'web-app', label: 'Web Application', icon: Globe },
  { id: 'mobile-app', label: 'Mobile App', icon: Smartphone },
  { id: 'iot', label: 'IoT Solution', icon: Cpu },
  { id: 'blockchain', label: 'Blockchain', icon: Link2 },
  { id: 'ai-ml', label: 'AI/ML Solution', icon: Brain },
  { id: 'desktop-app', label: 'Desktop App', icon: Monitor },
  { id: 'game', label: 'Game', icon: Gamepad2 },
  { id: 'other', label: 'Other', icon: Zap }
];

  const complexityLevels = ['Beginner', 'Intermediate', 'Advanced'];
  const durations = ['1-2 days', '3-5 days', '1 week', '2+ weeks'];
  const teamSizes = ['Solo (1)', 'Small (2-3)', 'Medium (4-6)', 'Large (7+)'];

  // Add htmx icon URL for default custom techs
  const HTMX_ICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/htmx/htmx-original.svg';

  // Add more web dev techs
  const techOptionsInitial = [
    { name: 'React'},
    { name: 'Vue.js' },
    { name: 'Angular' },
    { name: 'Node.js' },
    { name: 'Next.js' },
    { name: 'Svelte'},
    { name: 'Supabase'},
    { name: 'MySQL' },
    { name: 'Prisma'},
    { name: 'Bootstrap' },
    { name: 'Python' },
    { name: 'Django'},
    { name: 'Flask'},
    { name: 'Express.js'},
    { name: 'MongoDB'},
    { name: 'PostgreSQL'},
    { name: 'Firebase'},
    { name: 'AWS'},
     //{ name: 'Docker', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/docker/docker-original.svg' },
    //{ name: 'Kubernetes', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/kubernetes/kubernetes-plain.svg' },
    { name: 'TensorFlow'},
    { name: 'PyTorch'},
    { name: 'React Native'},
    { name: 'Flutter'},
    { name: 'Swift'},
    { name: 'Kotlin'},
    { name: 'Rust'},
    { name: 'Go'},
    { name: 'PHP'},
    { name: 'Laravel'},
    { name: 'Spring Boot'},
    { name: 'Redis'}
     ];

  // Use state for techOptions so we can add custom techs dynamically
  const [techOptions, setTechOptions] = useState(techOptionsInitial);

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleProjectTypeSelect = (type: string) => {
    setFormData(prev => ({ ...prev, projectType: type }));
  };

  // Update handleTechToggle to work with tech objects
  const handleTechToggle = (techObj: { name: string }) => {
    setFormData(prev => ({
      ...prev,
      techPreferences: prev.techPreferences.some(t => t.name === techObj.name)
        ? prev.techPreferences.filter(t => t.name !== techObj.name)
        : [...prev.techPreferences, techObj]
    }));
  };

  // Update addCustomTech to insert at the start if not present
  const addCustomTech = () => {
    if (
      formData.customTech &&
      !techOptions.some(t => t.name.toLowerCase() === formData.customTech.toLowerCase())
    ) {
      const newTech = {
        name: formData.customTech,
        icon: HTMX_ICON,
      };
      setTechOptions(prev => [newTech, ...prev]);
      setFormData(prev => ({
        ...prev,
        techPreferences: [...prev.techPreferences, newTech],
        customTech: '',
      }));
    }
  };

  const generateIdeas = async () => {
    setIsGenerating(true);
    try {
      let hackathonDataLocal = '';
      // Fetch hackathon data if URL provided
      if (formData.hackathonUrl) {
        try {
          const response = await fetch(`https://r.jina.ai/${encodeURIComponent(formData.hackathonUrl)}`);
          hackathonDataLocal = await response.text();
          setHackathonData(hackathonDataLocal);
        } catch (error) {
          console.error('Error fetching hackathon data:', error);
        }
      } else {
        setHackathonData('');
      }

      // Prepare combined details
      const combinedDetails = `
Project Description: ${formData.projectDescription}
Project Type: ${formData.projectType}
Complexity Level: ${formData.complexityLevel}
Duration: ${formData.projectDuration}
Team Size: ${formData.teamSize}
Tech Preferences: ${formData.techPreferences.map(t => t.name).join(', ')}
${hackathonDataLocal ? `\nHackathon Details: ${hackathonDataLocal}` : ''}
      `.trim();

      // Generate ideas using API
      const response = await fetch('https://back-milena-api-point-871c15b3.koyeb.app/generateidea', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ detailes: combinedDetails })
      });

      if (!response.ok) {
        throw new Error('Failed to generate ideas');
      }

      const ideas = await response.json();
      setProjectIdeas(ideas);
      // setIsGenerated(true); // This line is removed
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
      setIsGenerating(false);
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return formData.projectDescription.trim().length > 0;
      case 2:
        return formData.projectType;
      case 3:
        return formData.techPreferences.length > 0;
      case 4:
        return true;
      default:
        return false;
    }
  };

  // Add useEffect to auto-trigger generateIdeas on step 4
  useEffect(() => {
    if (currentStep === 4 && !isGenerating && projectIdeas.length === 0) {
      setIsGenerating(true);
      generateIdeas();
    }
    // eslint-disable-next-line
  }, [currentStep]);

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-x-2 flex fixed top-[0.5rem] right-6 z-[50]">
          <NotificationBell />
          <UserMenu />
        </div>
        
        <div className="mx-auto space-y-8">

{/* Progress Stepper
<div className="relative flex items-center justify-between mb-8">
  {/* Horizontal line behind the circles *}
  <div className="absolute top-5 left-0 right-0 h-0.5 bg-border z-0 mx-auto w-[47rem]" />

  {steps.map((step, index) => (
    <div key={step.number} className="flex flex-col items-center z-10 w-full">
      {/* Circle *}
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium border-2 mx-auto ${
          currentStep >= step.number
            ? 'bg-primary text-primary-foreground border-primary'
            : 'bg-background text-muted-foreground border-border'
        }`}
      >
        {currentStep > step.number ? (
          <CheckCircle className="h-5 w-5" />
        ) : (
          step.number
        )}
      </div>

      {/* Labels *}
      <div className="mt-2 text-center w-max">
        <div className="text-sm font-medium text-foreground">
          {step.title}
        </div>
        <div className="text-xs text-muted-foreground">
          {step.description}
        </div>
      </div>
    </div>
  ))}
</div>
 */}

{/* Progress Stepper */}
<div className="relative flex items-center justify-between mb-8">
  {/* Connecting Line */}
  <div className="absolute top-5 left-[10%] right-[10%] h-0.5 bg-border z-0" />

  {steps.map((step, index) => (
    <div
      key={step.number}
      className={`flex flex-col items-center z-10 ${
        index !== 0 && index !== steps.length - 1 ? '' : ''
      }`}
    >
      {/* Circle */}
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium border-2 mx-auto ${
          currentStep >= step.number
            ? 'bg-primary text-primary-foreground border-primary'
            : 'bg-background text-muted-foreground border-border'
        }`}
      >
        {currentStep > step.number ? (
          <CheckCircle className="h-5 w-5" />
        ) : (
          step.number == 4 ? <Sparkles className="h-5 w-5" /> : step.number
        )}
      </div>

      {/* Labels */}
      <div className="mt-2 text-center w-max">
        <div className="text-base font-medium text-foreground">
          {step.title}
        </div>
        <div className="text-sm text-muted-foreground">
          {step.description}
        </div>
      </div>
    </div>
  ))}
</div>


          {/* Progress Bar 
          <Progress value={(currentStep / 4) * 100} className="w-full" />
*/}
          {/* Step Content */}
          <Card style={{
            border: 'none',
            boxShadow: 'none',
            padding: '0rem',
            paddingTop: '0rem'
            }}>

            <CardContent style={{
            border: 'none',
            boxShadow: 'none',
            padding: '0rem',
            paddingTop: '0rem'
            }}>
              {/* Step 1: Project Details */}
              {currentStep === 1 && (
                <div className="flex justify-between space-y-6">
                  <div className="w-full">
                    
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">
                          Project Description *
                        </label>
                        <Textarea
                          placeholder="Describe your project idea, goals, or what you want to build..."
                          value={formData.projectDescription}
                          onChange={(e) => setFormData(prev => ({ ...prev, projectDescription: e.target.value }))}
                          className="min-h-[120px]"
                        />
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">
                          Hackathon URL (Optional)
                        </label>
                        <div className="flex gap-2">
                          <Input
                            placeholder="https://hackathon-website.com"
                            value={formData.hackathonUrl}
                            onChange={(e) => setFormData(prev => ({ ...prev, hackathonUrl: e.target.value }))}
                          />
                          {/* <Button variant="outline" size="sm">
                            <Link2 className="h-4 w-4" />
                          </Button> */}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Add hackathon URL to get theme-specific ideas
                        </p>
                      </div>
                    </div>
                  {/* Navigation Buttons */}
              <div className="flex space-x-2 justify-end mt-5">
                <Button 
                className="rounded-full w-10 h-10"
                  variant="outline" 
                  onClick={handlePrevious}
                  disabled={currentStep === 1}
                >
                  <ArrowLeft className="h-5.5 w-5.5" />
                </Button>
                
                {currentStep < 4 && (
                  <Button 
                  className="rounded-full h-10 w-10"
                    onClick={handleNext}
                    disabled={!canProceed()}
                  >
                    <ArrowRight className="h-5.5 w-5.5" />
                  </Button>
                )}
              </div>
              </div>
                  <div className="p-2 text-center">
                    <Comder style={{
                      width: '21rem',
                      marginTop:'-4rem',
                      marginLeft: '3rem',
                    }}/>
                  </div>
                </div>
              )}

              {/* Step 2: Project Configuration */}
              {currentStep === 2 && (
                <div className="flex justify-between space-y-6">
                
                  {/* Project Type */}
                  <div className="w-full">
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Project Type *
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-2 gap-1.5">
                      {projectTypes.map((type) => (
                    <button
                    key={type.id}
                    onClick={() => handleProjectTypeSelect(type.id)}
                    className={`group pl-4 pr-4 pt-3.5 pb-3.5 rounded-lg border transition-all text-left ${
                      formData.projectType === type.id
                        ? 'border-transparent bg-primary/5'
                        : 'border-border hover:bg-muted'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <type.icon
                          className={`h-5 w-5 transition-colors ${
                            formData.projectType === type.id
                              ? 'text-foreground'
                              : 'text-muted-foreground group-hover:text-foreground'
                          }`}
                        />
                        <span
                          className={`text-sm font-medium transition-colors ${
                            formData.projectType === type.id
                              ? 'text-foreground'
                              : 'text-muted-foreground group-hover:text-foreground'
                          }`}
                        >
                          {type.label}
                        </span>
                      </div>
                      {formData.projectType === type.id && (
                        <CheckCircle className="h-4 w-4 text-primary" />
                      )}
                    </div>
                  </button>
                  

                      ))}
                    </div>
                  {/* Navigation Buttons */}
              <div className="flex space-x-2 justify-end mt-[1.6rem]">
                <Button 
                className="rounded-full w-10 h-10"
                  variant="outline" 
                  onClick={handlePrevious}
                  disabled={currentStep === 1}
                >
                  <ArrowLeft className="h-5.5 w-5.5" />
                </Button>
                
                {currentStep < 4 && (
                  <Button 
                  className="rounded-full h-10 w-10"
                    onClick={handleNext}
                    disabled={!canProceed()}
                  >
                    <ArrowRight className="h-5.5 w-5.5" />
                  </Button>
                )}
              </div>
              </div>
                  <div className="p-2 text-center">
                    <TechBabu style={{
                      width: '21rem',
                      marginTop:'-4.53rem',
                      marginLeft: '3rem',
                    }}/>
                  </div>

{/*
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Complexity Level *}
                    <div>
                      <label className="text-sm font-medium text-foreground mb-2 block">
                        Complexity Level *
                      </label>
                      <div className="space-y-2">
                        {complexityLevels.map((level) => (
                          <button
                            key={level}
                            onClick={() => setFormData(prev => ({ ...prev, complexityLevel: level }))}
                            className={`w-full p-3 rounded-lg border text-left ${
                              formData.complexityLevel === level
                                ? 'border-primary bg-primary/5'
                                : 'border-border hover:border-primary/50'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm">{level}</span>
                              {formData.complexityLevel === level && (
                                <CheckCircle className="h-4 w-4 text-primary" />
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Project Duration *}
                    <div>
                      <label className="text-sm font-medium text-foreground mb-2 block">
                        Project Duration *
                      </label>
                      <div className="space-y-2">
                        {durations.map((duration) => (
                          <button
                            key={duration}
                            onClick={() => setFormData(prev => ({ ...prev, projectDuration: duration }))}
                            className={`w-full p-3 rounded-lg border text-left ${
                              formData.projectDuration === duration
                                ? 'border-primary bg-primary/5'
                                : 'border-border hover:border-primary/50'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm">{duration}</span>
                              {formData.projectDuration === duration && (
                                <CheckCircle className="h-4 w-4 text-primary" />
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Team Size *}
                    <div>
                      <label className="text-sm font-medium text-foreground mb-2 block">
                        Team Size *
                      </label>
                      <div className="space-y-2">
                        {teamSizes.map((size) => (
                          <button
                            key={size}
                            onClick={() => setFormData(prev => ({ ...prev, teamSize: size }))}
                            className={`w-full p-3 rounded-lg border text-left ${
                              formData.teamSize === size
                                ? 'border-primary bg-primary/5'
                                : 'border-border hover:border-primary/50'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm">{size}</span>
                              {formData.teamSize === size && (
                                <CheckCircle className="h-4 w-4 text-primary" />
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
*/}
                  
                </div>
              )}

              {/* Step 3: Technology Preferences */}
              {currentStep === 3 && (
                <div className="flex justify-between space-y-6">
                  <div className="w-full">
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Project Technologies *
                    </label>
                     {/* Custom Technology Input */}
                     <div className="flex gap-2 mb-2">
                      <Input
                        placeholder="Add custom technology..."
                        value={formData.customTech}
                        onChange={(e) => setFormData(prev => ({ ...prev, customTech: e.target.value }))}
                        onKeyPress={(e) => e.key === 'Enter' && addCustomTech()}
                      />
                      <Button onClick={addCustomTech} variant="outline" size="sm" 
                      style={{
                        height: '2.5rem'
                      }}>
                        Add
                      </Button>
                    </div>


                    <div className="flex flex-wrap gap-1.5">
                      {techOptions.map((tech) => (
                        <button
                          key={tech.name}
                          onClick={() => handleTechToggle(tech)}
                          className={`pr-1.5 pl-1.5 pb-1.5 h-[30px] rounded-md text-sm transition-all border ${
                            formData.techPreferences.some(t => t.name === tech.name)
                              ? 'bg-primary/5 pt-[0.25rem] border-transparent text-foreground'
                              : 'pt-[0.25rem] border-border hover:bg-muted hover:text-foreground text-muted-foreground'
                          }`}
                          style={{ display: 'flex', alignItems: 'center', gap: '0.4em' }}
                        >
                          
                            <img src={`https://api-point-search.vercel.app/icon/${tech.name.toLowerCase().replace(/[.\/\s]/g, '')}`}
                            alt={tech.name} loading="lazy" style={{ width: '1em', height: '1em', objectFit: 'contain', marginRight: '0.4em' }} />
                          
                          {tech.name}
                        </button>
                      ))}
                    </div>

                   
                    {/* Selected Technologies */}
                    {/* Removed Selected Technologies badge section */}
                  {/* Navigation Buttons */}
              <div className="flex space-x-2 justify-end mt-[1.4rem]">
                <Button 
                className="rounded-full w-10 h-10"
                  variant="outline" 
                  onClick={handlePrevious}
                  disabled={currentStep === 1}
                >
                  <ArrowLeft className="h-5.5 w-5.5" />
                </Button>
                
                {currentStep < 4 && (
                  <Button 
                  className="rounded-full h-10 w-10"
                    onClick={handleNext}
                    disabled={!canProceed()}
                  >
                    <ArrowRight className="h-5.5 w-5.5" />
                  </Button>
                )}
              </div>
              </div>
                  <div className="p-2 text-center">
                    <SystemHehe style={{
                      width: '21rem',
                      marginTop:'-4.22853rem',
                      marginLeft: '3rem',
                      scale: '1.19'
                    }}/>
                  </div>
                </div>
              )}

              {/* Step 4: Generate (auto loading, no summary, no button) */}
              {currentStep === 4 && (
                <div className="space-y-6 pt-5">
                  {isGenerating && <GenerateIdeasLoading
  hackathonUrl={formData.hackathonUrl}
  projectType={formData.projectType}
  techStacks={formData.techPreferences.map(t => t.name).join(', ')}
  apiResponse={hackathonData} // ya jo bhi tum fetch karte ho
  ideaResult={{
    title: projectIdeas[0]?.title || '',
    techStack: projectIdeas[0]?.techStack || '',
    description: projectIdeas[0]?.description || '',
  }}
/>}
                  {!isGenerating && projectIdeas.length > 0 && (
                    <div className="space-y-8">
                      {projectIdeas.map((idea, index) => (
                          <ProjectIdeaCard 
                            key={index} 
                            {...idea} 
                            onBookmark={() => setHasBookmarkedAny(true)}
                          />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        <ConfirmDialog />
        
        {/* Debug panel - remove in production 
        <div className="fixed bottom-4 right-4 bg-blue-500 text-white p-2 rounded text-xs z-50">
          <div>Step: {currentStep}</div>
          <div>Ideas: {projectIdeas.length}</div>
          <div>Generating: {isGenerating ? 'Yes' : 'No'}</div>
          <div>Bookmarked: {hasBookmarkedAny ? 'Yes' : 'No'}</div>
          <div>Should Block: {shouldBlockNavigation() ? 'Yes' : 'No'}</div>
        </div>*/}
      </DashboardLayout>
    </ProtectedRoute>
  );
};        

export default GenerateIdeas;
