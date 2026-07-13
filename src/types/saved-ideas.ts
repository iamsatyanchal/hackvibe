
export interface SavedIdeaData {
  title: string;
  description: string;
  techStack: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedTime: string;
  problem_solved: string;
  core_features: string[];
  bonus_features: string[];
  free_apis: Array<{
    name: string;
    purpose: string;
    link: string;
  }>;
  theme_match_percent: number;
  project_prompt: string;
}
