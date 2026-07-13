
-- Create a table for saved ideas
CREATE TABLE public.saved_ideas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  hackathon_id UUID REFERENCES public.hackathons(id),
  idea_data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add Row Level Security (RLS) to ensure users can only see their own saved ideas
ALTER TABLE public.saved_ideas ENABLE ROW LEVEL SECURITY;

-- Create policy that allows users to SELECT their own saved ideas
CREATE POLICY "Users can view their own saved ideas" 
  ON public.saved_ideas 
  FOR SELECT 
  USING (auth.uid() = user_id);

-- Create policy that allows users to INSERT their own saved ideas
CREATE POLICY "Users can create their own saved ideas" 
  ON public.saved_ideas 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Create policy that allows users to DELETE their own saved ideas
CREATE POLICY "Users can delete their own saved ideas" 
  ON public.saved_ideas 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Create index for better performance
CREATE INDEX idx_saved_ideas_user_id ON public.saved_ideas(user_id);
CREATE INDEX idx_saved_ideas_hackathon_id ON public.saved_ideas(hackathon_id);
