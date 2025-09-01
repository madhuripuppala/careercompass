/**
 * @fileoverview Service for interacting with the YouTube Data API.
 */
type YouTubeVideo = {
    title: string;
    url: string;
    thumbnailUrl: string;
};

export async function searchYoutubeVideos(query: string, maxResults = 2): Promise<YouTubeVideo[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    console.warn('YouTube API key is not set. Skipping video search.');
    return [];
  }

  const searchUrl = new URL('https://www.googleapis.com/youtube/v3/search');
  searchUrl.searchParams.set('part', 'snippet');
  searchUrl.searchParams.set('q', query);
  searchUrl.searchParams.set('type', 'video');
  searchUrl.searchParams.set('maxResults', maxResults.toString());
  searchUrl.searchParams.set('key', apiKey);

  try {
    const response = await fetch(searchUrl.toString());
    if (!response.ok) {
        const errorData = await response.json();
        console.error('YouTube API Error:', errorData);
        throw new Error(`YouTube API request failed with status ${response.status}`);
    }

    const data = await response.json();

    return data.items.map((item: any) => ({
      title: item.snippet.title,
      url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
      thumbnailUrl: item.snippet.thumbnails.high.url,
    }));
  } catch (error) {
    console.error('Error fetching YouTube videos:', error);
    // Return an empty array on error to avoid breaking the entire flow
    return [];
  }
}
