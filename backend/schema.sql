-- Create broadcasts table
drop table if exists public.broadcasts;

create table public.broadcasts (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  category text not null,
  title text not null,
  duration text not null,
  image text not null,
  locked boolean default false,
  script text, -- New column for storing the transcript
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.broadcasts enable row level security;

-- Create policy to allow read access for everyone
create policy "Allow public read access"
on public.broadcasts for select
to public
using (true);

-- Insert seed data with Scripts
insert into public.broadcasts (source, category, title, duration, image, locked, script)
values
  (
    'BBC', 
    'Tech', 
    'Tech News Update', 
    '5 min', 
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBiCkLtbxCGs94q9SggT78obddn6IAfsFkwWGavFaawLH8tFXGSJTJltrDIuHLwEKILHXPD9MFjW_1sd4bsblua7TLikOnx0cl_uKbG1nRTv0NlNqhmW7fqdKgsGsTXFZYlE2K2_-I_4KZR2nhQbY0rzWpd2ZrT1qeAEKeyAWpr4V3JA1J_xP77DvIJVXP-KK8gBKHymQ4Y0lXtdJk_o1oYLZx9NaE3Rw79WodYXwod2utpJVrG9QQZDEvl5pIPIGGKGndvjj_qn0Wt', 
    false,
    'Welcome to BBC Tech. Today we discuss the latest in quantum computing. Researchers have achieved a new milestone in error correction. This breakthrough could pave the way for stable quantum processors. In other news, major tech companies are adopting new sustainability standards for data centers.'
  ),
  (
    'CNN', 
    'Travel', 
    'Global Travel Trends', 
    '8 min', 
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDbAut5Vbt2xOLz4ldnbqirZIN32yi6Kn-kf3Mxz09knP6WifxjrGaRO62M4ohm9phu7q2Bn9FENetme13Qyv-Kfz_CI-25nZi_sI7yKmBS8dsyF4iVEUsldvY2vy4bauihAMbNpWwwR4EbyN97UON1_oMOCTeVcxtWckgf1F8kXzIY5AwiaUWPdxMVLWKbrldol1OJBcXuczD7kTkYCq6HbU053nAM0nYvWxj45AUYq2T0_mha4G4CcDYWGT5wA4mMR-93XidgDr6N', 
    false,
    'This is CNN Travel. Post-pandemic travel is surging, with a focus on eco-tourism. Travelers are increasingly choosing destinations that prioritize conservation. We take you to Costa Rica to see how local communities are benefiting from this green wave.'
  ),
  (
    'NPR', 
    'Science', 
    'Science Friday', 
    '12 min', 
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDI5vtPnFt89jnhqWzzrW8Q4p61hBRz7vvUaTPcANppdwXIX_V2emjAZyL5D6eCxpJgYPrREZua827Wyg_MJkFoowzYOga2qTLzCP8_wD4o8-rvsRbUJX7BWUeGjb_xsqv2EfZiTSM6xyR1FxbYTLtfPiS5WX6QCX2sm0z0mWAjdJ3n5P52zCJVPSRyfzt6XQw2GW0K-iin3FWAhb3Oek8hkLMkaoaJv9rCXrU4kQSB13VwDBipACST_Jrl65zYAhkz0Tjf5u-c_o1d', 
    false,
    'It is Science Friday. A new study on sleep patterns reveals surprising links to memory formation. Scientists monitored brain activity during deep sleep and found it crucial for learning new skills. We interview the lead researcher from Stanford University.'
  ),
  (
    'TED', 
    'Ideas', 
    'Ideas Worth Spreading', 
    '15 min', 
    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=400', 
    false,
    'Welcome to TED Radio Hour. Today''s idea: vulnerability. Brené Brown discusses how embracing our imperfections can lead to courage and connection. She shares insights from her research on shame and empathy.'
  ),
  (
    'WSJ', 
    'Business', 
    'Market Morning Wrap', 
    '6 min', 
    'https://images.unsplash.com/photo-1611974717482-48245ac005b4?auto=format&fit=crop&q=80&w=400', 
    false,
    'Good morning from the Wall Street Journal. Global markets are reacting to the latest inflation data. Central banks are signaling a potential pause in rate hikes. Meanwhile, tech stocks saw a rally late yesterday.'
  ),
  (
    'VOX', 
    'Culture', 
    'The Art of Conversation', 
    '10 min', 
    'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&q=80&w=400', 
    false,
    'This is Vox. Why is small talk so difficult? Today we explore the psychology behind casual conversation. Experts suggest that asking open-ended questions is the key to breaking the ice and building meaningful relationships.'
  );
