
-- Drop the separate tables for faqs, judges, prizes, and schedule
DROP TABLE IF EXISTS public.faqs CASCADE;
DROP TABLE IF EXISTS public.judges CASCADE;
DROP TABLE IF EXISTS public.prizes CASCADE;
DROP TABLE IF EXISTS public.schedule CASCADE;

-- Add JSON columns to the hackathons table for storing this data
ALTER TABLE public.hackathons 
ADD COLUMN judges JSONB DEFAULT '[]'::jsonb,
ADD COLUMN prizes JSONB DEFAULT '[]'::jsonb,
ADD COLUMN schedule JSONB DEFAULT '[]'::jsonb,
ADD COLUMN faqs JSONB DEFAULT '[]'::jsonb;

-- Update the existing hackathon with sample data
UPDATE public.hackathons 
SET 
  judges = '[
    {
      "name": "Sarah Chen",
      "title": "Partner",
      "company": "Andreessen Horowitz",
      "image": "https://api.dicebear.com/9.x/notionists/svg?seed=sarah",
      "bio": "Sarah is a seasoned venture capitalist with over 15 years of experience in tech investments.",
      "expertise": ["FinTech", "AI/ML", "Enterprise Software"]
    },
    {
      "name": "Marcus Johnson",
      "title": "CTO",
      "company": "Stripe",
      "image": "https://api.dicebear.com/9.x/notionists/svg?seed=marcus",
      "bio": "Marcus leads engineering at Stripe and has built multiple successful startups.",
      "expertise": ["Payments", "Infrastructure", "Web3"]
    },
    {
      "name": "Dr. Priya Patel",
      "title": "Director of AI",
      "company": "Google",
      "image": "https://api.dicebear.com/9.x/notionists/svg?seed=priya",
      "bio": "Dr. Patel leads AI research initiatives and has published 50+ papers on machine learning.",
      "expertise": ["AI/ML", "Research", "Product Strategy"]
    }
  ]'::jsonb,
  prizes = '[
    {
      "position": "1st Place",
      "amount": "$50,000",
      "description": "Grand Prize Winner + Mentorship Program",
      "sponsor": "TechCrunch"
    },
    {
      "position": "2nd Place",
      "amount": "$25,000",
      "description": "Runner-up + Y Combinator Interview",
      "sponsor": "Y Combinator"
    },
    {
      "position": "3rd Place",
      "amount": "$10,000",
      "description": "Third Place + AWS Credits",
      "sponsor": "Amazon Web Services"
    },
    {
      "position": "Best AI Solution",
      "amount": "$5,000",
      "description": "Special Category Prize",
      "sponsor": "OpenAI"
    }
  ]'::jsonb,
  schedule = '[
    {
      "time": "09:00 AM",
      "date": "Dec 15, 2024",
      "title": "Registration & Welcome",
      "description": "Check-in, team formation, and opening ceremony",
      "type": "registration"
    },
    {
      "time": "10:30 AM",
      "date": "Dec 15, 2024",
      "title": "Hacking Begins",
      "description": "Teams start working on their projects",
      "type": "workshop"
    },
    {
      "time": "01:00 PM",
      "date": "Dec 15, 2024",
      "title": "Lunch & Networking",
      "description": "Lunch break and networking opportunities",
      "type": "announcement"
    },
    {
      "time": "03:00 PM",
      "date": "Dec 16, 2024",
      "title": "Mid-point Check-in",
      "description": "Teams present progress to mentors",
      "type": "presentation"
    },
    {
      "time": "10:00 AM",
      "date": "Dec 17, 2024",
      "title": "Final Presentations",
      "description": "Teams present their final solutions",
      "type": "presentation"
    },
    {
      "time": "04:00 PM",
      "date": "Dec 17, 2024",
      "title": "Judging & Awards",
      "description": "Final judging and award ceremony",
      "type": "judging"
    }
  ]'::jsonb,
  faqs = '[
    {
      "question": "What should I bring to the hackathon?",
      "answer": "Bring your laptop, charger, and any hardware you might need. We will provide food, drinks, and WiFi."
    },
    {
      "question": "Can I participate remotely?",
      "answer": "This is an in-person event. All team members must be present at the venue."
    },
    {
      "question": "Are there any age restrictions?",
      "answer": "Participants must be 18 years or older, or have parental consent if under 18."
    },
    {
      "question": "What if I do not have a team?",
      "answer": "No worries! We will have a team formation session at the beginning of the event."
    }
  ]'::jsonb
WHERE id = '550e8400-e29b-41d4-a716-446655440000';
