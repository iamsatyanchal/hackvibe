
-- Create a table to track user hackathon registrations
CREATE TABLE public.user_hackathon_registrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  hackathon_id UUID REFERENCES public.hackathons(id) NOT NULL,
  registered_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'registered',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, hackathon_id)
);

-- Add Row Level Security (RLS)
ALTER TABLE public.user_hackathon_registrations ENABLE ROW LEVEL SECURITY;

-- Create policies for user hackathon registrations
CREATE POLICY "Users can view their own registrations" 
  ON public.user_hackathon_registrations 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own registrations" 
  ON public.user_hackathon_registrations 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own registrations" 
  ON public.user_hackathon_registrations 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own registrations" 
  ON public.user_hackathon_registrations 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Create a table for custom hackathon events that users can add
CREATE TABLE public.custom_hackathon_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  title TEXT NOT NULL,
  date DATE NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add Row Level Security (RLS) for custom events
ALTER TABLE public.custom_hackathon_events ENABLE ROW LEVEL SECURITY;

-- Create policies for custom hackathon events
CREATE POLICY "Users can view their own custom events" 
  ON public.custom_hackathon_events 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own custom events" 
  ON public.custom_hackathon_events 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own custom events" 
  ON public.custom_hackathon_events 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own custom events" 
  ON public.custom_hackathon_events 
  FOR DELETE 
  USING (auth.uid() = user_id);
