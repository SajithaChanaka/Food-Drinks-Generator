if (!process.env.PIXABAY_API_KEY) {
  throw new Error('PIXABAY_API_KEY is not defined in environment variables');
}

const PIXABAY_BASE = 'https://pixabay.com/api/';

export async function fetchFoodImage(recipeTitle: string): Promise<string> {
  const res = await fetch(
    `${PIXABAY_BASE}?key=${process.env.PIXABAY_API_KEY}&q=${encodeURIComponent(recipeTitle + ' food')}&image_type=photo&orientation=horizontal&per_page=3&safesearch=true`,
    {
      next: { revalidate: 3600 },
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Pixabay API error ${res.status}: ${errText}`);
  }

  const data = await res.json();
  if (!data.hits || data.hits.length === 0) {
    throw new Error('No photos found from Pixabay');
  }

  return data.hits[0].webformatURL;
}