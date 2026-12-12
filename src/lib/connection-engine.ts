export type DiscoveryItem = { title: string; link: string; description: string; publishedAt?: string; queryLabel: string };

const FEEDS = [
  { label: "Founder and startup communities", query: '"founder community" OR startup founder OR entrepreneur network' },
  { label: "Creator economy and positive creators", query: '"creator economy" OR creator community OR independent creator' },
  { label: "Personal growth and leadership", query: '"personal development" OR leadership community OR growth mindset' },
  { label: "Business builders and operators", query: '"small business founder" OR business builder OR bootstrapped startup' },
  { label: "Podcasts and educational voices", query: '"entrepreneurship podcast" OR leadership podcast OR personal growth podcast' },
];
const TERMS = ["founder","entrepreneur","startup","community","creator","leadership","growth","personal development","mindset","discipline","resilience","education","mentor","coach","builder","business","podcast","innovation","purpose","impact"];

function clean(value: string) {
  return value.replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
}
export function scoreDiscovery(title: string, description: string) {
  const text = (title + " " + description).toLowerCase();
  const tags = TERMS.filter(term => text.includes(term));
  return { score: Math.min(96, 18 + tags.length * 9), tags: tags.slice(0,8) };
}
export function inferEntityType(title: string, description: string) {
  const t=(title+" "+description).toLowerCase();
  if (/podcast|episode/.test(t)) return "podcast";
  if (/community|network|forum|group/.test(t)) return "community";
  if (/founder|ceo|entrepreneur/.test(t)) return "founder";
  if (/creator|influencer|youtube|newsletter/.test(t)) return "creator";
  if (/startup|company|business/.test(t)) return "company";
  if (/event|summit|conference/.test(t)) return "event";
  if (/publication|magazine|journal/.test(t)) return "publication";
  return "organization";
}
export async function discoverPublicItems(): Promise<DiscoveryItem[]> {
  const all: DiscoveryItem[] = [];
  for (const feed of FEEDS) {
    const url="https://news.google.com/rss/search?q="+encodeURIComponent(feed.query)+"&hl=en-US&gl=US&ceid=US:en";
    const response=await fetch(url,{headers:{"User-Agent":"ItWillWorkConnectionEngine/1.0 (+https://it-will-work.vercel.app)"},signal:AbortSignal.timeout(12000),cache:"no-store"});
    if (!response.ok) continue;
    const xml=await response.text();
    for (const match of [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0,12)) {
      const block=match[1];
      const title=clean(block.match(/<title>([\s\S]*?)<\/title>/)?.[1]??"");
      const link=clean(block.match(/<link>([\s\S]*?)<\/link>/)?.[1]??"");
      const description=clean(block.match(/<description>([\s\S]*?)<\/description>/)?.[1]??"");
      const publishedAt=clean(block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1]??"");
      if(title && /^https?:\/\//i.test(link)) all.push({title,link,description:description.slice(0,1200),publishedAt,queryLabel:feed.label});
    }
  }
  return all;
}