
import React from 'react';
import Terminal from './terminal';
import Cubeload from './cubeload.svg?react';

interface IdeaResult {
  title: string;
  techStack: string;
  description: string;
}

interface GenerateIdeasLoadingProps {
  hackathonUrl: string;
  projectType: string;
  techStacks: string;
  apiResponse: any;
  ideaResult: IdeaResult;
}

const GenerateIdeasLoading: React.FC<GenerateIdeasLoadingProps> = ({
  hackathonUrl,
  projectType,
  techStacks,
  apiResponse,
  ideaResult,
}) => {
  const terminalLines = [
    { text: `curl ${hackathonUrl}`, type: 'input', delay: 800, color: 'text-blue-500' },
      { text: '=================================================', type: 'output', delay: 900 },
      { text: JSON.stringify(apiResponse, null, 2) != "" ? JSON.stringify(apiResponse, null, 2) : 'fetching hackathon data...', type: 'output-fetched', delay: 900 },
      { text: '=================================================', type: 'output', delay: 900 },
      { text: `Received 200 OK — response parsed as Markdown`, type: 'output', delay: 1000 },
    
      { text: `curl -X POST /generateideas --data '{ "type": "${projectType}", "stacks": "${techStacks}" }'`, type: 'input', delay: 1200, color: 'text-blue-500' },
      { text: `Received 200 OK — generation request acknowledged`, type: 'output', delay: 1200 },
    
      { text: `Project type: ${projectType}`, type: 'output', delay: 1700 },
      { text: `Tech stacks: ${techStacks}`, type: 'output', delay: 1700 },
    
      { text: `[INFO] Resolving stack dependencies...`, type: 'output', delay: 1600 },
      { text: `[INFO] Loading core AI engine from ./core/ai-engine.js`, type: 'output', delay: 1800 },
      { text: `[INFO] Initializing generation context`, type: 'output', delay: 1800 },
    
      { text: `[SYSTEM] Executing LLM prompt pipeline...`, type: 'output', delay: 1600 },
      { text: `[SYSTEM] Waiting for AI model response`, type: 'output', delay: 1000 },
    
      { text: `Generating ideas...`, type: 'output', delay: 1000 },
      { text: `[SUCCESS] Ideas successfully retrieved..`, type: 'output', delay: 800 },
    
      { text: `Preparing output...`, type: 'output', delay: 1000 },
      { text: '', type: 'output', delay: 100 },
      { text: '', type: 'output', delay: 100 },
  ];

  return (
    <div className="flex md:flex-row justify-between">
     
      <div className="w-[65%]">
        <Terminal className="h-[17rem]" style={{paddingBottom: '2rem'}} title="Generating Ideas" lines={terminalLines} />
      </div>
      
      <div>
        <Cubeload className="mx-auto w-[280px] mb-2"
          style={{
            width: '280px',
            scale: '1.4',
            marginLeft: '3rem',
            marginTop: '-0.6rem',
            marginRight: '2rem'
          }}
        />
      </div>
    </div>
  );
};

export default GenerateIdeasLoading;
