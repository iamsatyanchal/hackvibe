
-- Add some demo notifications for users
INSERT INTO public.notifications (user_id, title, message, type, hackathon_id) 
SELECT 
  auth.uid(),
  'New Hackathon Alert!',
  'A new hackathon "Tech Innovation Challenge 2024" has been added. Check it out!',
  'info',
  (SELECT id FROM public.hackathons LIMIT 1)
WHERE auth.uid() IS NOT NULL;

INSERT INTO public.notifications (user_id, title, message, type) 
SELECT 
  auth.uid(),
  'Profile Updated',
  'Your profile has been successfully updated with the latest information.',
  'success'
WHERE auth.uid() IS NOT NULL;

INSERT INTO public.notifications (user_id, title, message, type) 
SELECT 
  auth.uid(),
  'Idea Bookmarked',
  'You have successfully bookmarked a new project idea. Check your saved ideas!',
  'success'
WHERE auth.uid() IS NOT NULL;

INSERT INTO public.notifications (user_id, title, message, type) 
SELECT 
  auth.uid(),
  'Reminder',
  'Don''t forget to submit your project before the deadline!',
  'warning'
WHERE auth.uid() IS NOT NULL;
