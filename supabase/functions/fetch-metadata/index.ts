import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { url } = await req.json();
    if (!url) {
      return new Response(JSON.stringify({ error: 'url is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; Hussle/1.0; +https://hussle.app)',
        Accept: 'text/html,application/xhtml+xml',
      },
      redirect: 'follow',
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const html = await response.text();
    const metadata = parseMetadata(html, url);

    return new Response(JSON.stringify(metadata), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

function parseMetadata(html: string, url: string) {
  function getMeta(property: string): string | null {
    const regex = new RegExp(
      `<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`,
      'i'
    );
    const match = html.match(regex) ??
      html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${property}["']`, 'i'));
    return match?.[1] ?? null;
  }

  function getTitle(): string | null {
    const ogTitle = getMeta('og:title');
    if (ogTitle) return ogTitle;
    const twitterTitle = getMeta('twitter:title');
    if (twitterTitle) return twitterTitle;
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    return titleMatch?.[1]?.trim() ?? null;
  }

  const title = getTitle();
  const description = getMeta('og:description') ?? getMeta('description') ?? getMeta('twitter:description');
  const image = getMeta('og:image') ?? getMeta('twitter:image');
  const author = getMeta('author') ?? getMeta('article:author');

  return {
    title: title ?? new URL(url).hostname,
    description: description ?? '',
    image_url: image,
    author,
  };
}
