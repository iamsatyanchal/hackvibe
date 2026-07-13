
-- Create hackathons table
CREATE TABLE public.hackathons (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  image TEXT,
  start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE NOT NULL,
  location TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('upcoming', 'active', 'completed')),
  participants INTEGER DEFAULT 0,
  max_participants INTEGER,
  website TEXT,
  registration_deadline TIMESTAMP WITH TIME ZONE,
  tech_stacks TEXT[], -- Array of tech stack names
  requirements TEXT[], -- Array of requirements
  rules TEXT[], -- Array of rules
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create prizes table
CREATE TABLE public.prizes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  hackathon_id UUID REFERENCES public.hackathons(id) ON DELETE CASCADE NOT NULL,
  position TEXT NOT NULL,
  amount TEXT NOT NULL,
  description TEXT,
  sponsor TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create judges table
CREATE TABLE public.judges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  hackathon_id UUID REFERENCES public.hackathons(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  image TEXT,
  bio TEXT,
  expertise TEXT[], -- Array of expertise areas
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create schedule table
CREATE TABLE public.schedule (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  hackathon_id UUID REFERENCES public.hackathons(id) ON DELETE CASCADE NOT NULL,
  time TEXT NOT NULL,
  date TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL CHECK (type IN ('registration', 'workshop', 'presentation', 'judging', 'announcement')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create FAQs table
CREATE TABLE public.faqs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  hackathon_id UUID REFERENCES public.hackathons(id) ON DELETE CASCADE NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security (RLS) - making tables publicly readable for now
ALTER TABLE public.hackathons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.judges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access (you can modify these based on your needs)
CREATE POLICY "Allow public read access to hackathons" ON public.hackathons FOR SELECT TO PUBLIC USING (true);
CREATE POLICY "Allow public read access to prizes" ON public.prizes FOR SELECT TO PUBLIC USING (true);
CREATE POLICY "Allow public read access to judges" ON public.judges FOR SELECT TO PUBLIC USING (true);
CREATE POLICY "Allow public read access to schedule" ON public.schedule FOR SELECT TO PUBLIC USING (true);
CREATE POLICY "Allow public read access to faqs" ON public.faqs FOR SELECT TO PUBLIC USING (true);

-- Insert sample data for testing
INSERT INTO public.hackathons (
  id, name, description, image, start_date, end_date, location, status, 
  participants, max_participants, website, registration_deadline, 
  tech_stacks, requirements, rules
) VALUES (
  '550e8400-e29b-41d4-a716-446655440000',
  'TechCrunch Disrupt 2024',
  'Join the most prestigious startup competition where innovative ideas meet cutting-edge technology. Build revolutionary products that will shape the future of technology and compete for amazing prizes.',
  'https://api.dicebear.com/9.x/shapes/svg?seed=techcrunch',
  '2024-12-15T09:00:00Z',
  '2024-12-17T18:00:00Z',
  'San Francisco, CA',
  'upcoming',
  1250,
  2000,
  'https://techcrunch.com/disrupt',
  '2024-12-10T23:59:59Z',
  ARRAY['React', 'Node.js', 'AI/ML', 'Web3', 'Cloud'],
  ARRAY['Team of 2-4 members', 'At least one team member must be present', 'Original idea developed during the hackathon', 'Must use provided APIs'],
  ARRAY['No pre-existing code allowed', 'All work must be done during the event', 'Teams must present their solution', 'Code must be submitted before deadline']
);

-- Insert sample prizes
INSERT INTO public.prizes (hackathon_id, position, amount, description, sponsor) VALUES
('550e8400-e29b-41d4-a716-446655440000', '1st Place', '$50,000', 'Grand Prize Winner + Mentorship Program', 'TechCrunch'),
('550e8400-e29b-41d4-a716-446655440000', '2nd Place', '$25,000', 'Runner-up + Y Combinator Interview', 'Y Combinator'),
('550e8400-e29b-41d4-a716-446655440000', '3rd Place', '$10,000', 'Third Place + AWS Credits', 'Amazon Web Services'),
('550e8400-e29b-41d4-a716-446655440000', 'Best AI Solution', '$5,000', 'Special Category Prize', 'OpenAI');

-- Insert sample judges
INSERT INTO public.judges (hackathon_id, name, title, company, image, bio, expertise) VALUES
('550e8400-e29b-41d4-a716-446655440000', 'Sarah Chen', 'Partner', 'Andreessen Horowitz', 'https://api.dicebear.com/9.x/notionists/svg?seed=sarah', 'Sarah is a seasoned venture capitalist with over 15 years of experience in tech investments.', ARRAY['FinTech', 'AI/ML', 'Enterprise Software']),
('550e8400-e29b-41d4-a716-446655440000', 'Marcus Johnson', 'CTO', 'Stripe', 'https://api.dicebear.com/9.x/notionists/svg?seed=marcus', 'Marcus leads engineering at Stripe and has built multiple successful startups.', ARRAY['Payments', 'Infrastructure', 'Web3']),
('550e8400-e29b-41d4-a716-446655440000', 'Dr. Priya Patel', 'Director of AI', 'Google', 'https://api.dicebear.com/9.x/notionists/svg?seed=priya', 'Dr. Patel leads AI research initiatives and has published 50+ papers on machine learning.', ARRAY['AI/ML', 'Research', 'Product Strategy']);

-- Insert sample schedule
INSERT INTO public.schedule (hackathon_id, time, date, title, description, type) VALUES
('550e8400-e29b-41d4-a716-446655440000', '09:00 AM', 'Dec 15, 2024', 'Registration & Welcome', 'Check-in, team formation, and opening ceremony', 'registration'),
('550e8400-e29b-41d4-a716-446655440000', '10:30 AM', 'Dec 15, 2024', 'Hacking Begins', 'Teams start working on their projects', 'workshop'),
('550e8400-e29b-41d4-a716-446655440000', '01:00 PM', 'Dec 15, 2024', 'Lunch & Networking', 'Lunch break and networking opportunities', 'announcement'),
('550e8400-e29b-41d4-a716-446655440000', '03:00 PM', 'Dec 16, 2024', 'Mid-point Check-in', 'Teams present progress to mentors', 'presentation'),
('550e8400-e29b-41d4-a716-446655440000', '10:00 AM', 'Dec 17, 2024', 'Final Presentations', 'Teams present their final solutions', 'presentation'),
('550e8400-e29b-41d4-a716-446655440000', '04:00 PM', 'Dec 17, 2024', 'Judging & Awards', 'Final judging and award ceremony', 'judging');

-- Insert sample FAQs
INSERT INTO public.faqs (hackathon_id, question, answer) VALUES
('550e8400-e29b-41d4-a716-446655440000', 'What should I bring to the hackathon?', 'Bring your laptop, charger, and any hardware you might need. We''ll provide food, drinks, and WiFi.'),
('550e8400-e29b-41d4-a716-446655440000', 'Can I participate remotely?', 'This is an in-person event. All team members must be present at the venue.'),
('550e8400-e29b-41d4-a716-446655440000', 'Are there any age restrictions?', 'Participants must be 18 years or older, or have parental consent if under 18.'),
('550e8400-e29b-41d4-a716-446655440000', 'What if I don''t have a team?', 'No worries! We''ll have a team formation session at the beginning of the event.');
