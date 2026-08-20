const POLLINATIONS_API_KEY = import.meta.env.VITE_POLLINATIONS_API_KEY as string;

/**
 * Returns a Pollinations AI image URL with the provided key and prompt formatted for a soothing aesthetic.
 */
export function getPollinationsImageUrl(prompt: string, seed: number = 42): string {
  const soothingStyle = 'soothing pastel watercolor, soft lighting, minimalist concept art, high aesthetic, eye feast';
  const fullPrompt = encodeURIComponent(`${prompt}, ${soothingStyle}`);
  return `https://image.pollinations.ai/prompt/${fullPrompt}?key=${POLLINATIONS_API_KEY}&width=800&height=500&nologo=true&seed=${seed}`;
}

/**
 * Returns preset fallback concept illustrations in case offline.
 */
export function getFallbackConceptImage(subjectCategory: string): string {
  const images: Record<string, string> = {
    ai: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    math: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=800&q=80',
    science: 'https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&w=800&q=80',
    history: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=800&q=80',
    code: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
    neuroscience: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&w=800&q=80'
  };
  return images[subjectCategory.toLowerCase()] || 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=800&q=80';
}
