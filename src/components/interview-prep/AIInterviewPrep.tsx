import React from 'react';

import RealtimeTranscriber from './realtime-transcriber';
import { SavedIdeaData } from '@/types/saved-ideas';

interface AIInterviewPrepProps {
  projectData?: SavedIdeaData;
  isVisible: boolean;
}

const AIInterviewPrep: React.FC<AIInterviewPrepProps> = ({ projectData, isVisible }) => {
  return <RealtimeTranscriber projectData={projectData} isVisible={isVisible} />;
};

export default AIInterviewPrep;
