
-- Create a table for notifications
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info', -- info, success, warning, error
  is_read BOOLEAN NOT NULL DEFAULT false,
  hackathon_id UUID REFERENCES public.hackathons(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add Row Level Security (RLS) to ensure users can only see their own notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Create policy that allows users to SELECT their own notifications
CREATE POLICY "Users can view their own notifications" 
  ON public.notifications 
  FOR SELECT 
  USING (auth.uid() = user_id);

-- Create policy that allows users to UPDATE their own notifications (mark as read)
CREATE POLICY "Users can update their own notifications" 
  ON public.notifications 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Create index for better performance
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_created_at ON public.notifications(created_at DESC);

-- Insert some demo notifications
INSERT INTO public.notifications (user_id, title, message, type, hackathon_id) 
SELECT 
  auth.uid(),
  'Welcome to HackVibe!',
  'Start exploring hackathons and generating project ideas.',
  'info',
  NULL
WHERE auth.uid() IS NOT NULL;

INSERT INTO public.notifications (user_id, title, message, type, hackathon_id) 
SELECT 
  auth.uid(),
  'New Hackathon Available',
  'Check out the latest hackathon opportunities.',
  'success',
  (SELECT id FROM public.hackathons LIMIT 1)
WHERE auth.uid() IS NOT NULL;
