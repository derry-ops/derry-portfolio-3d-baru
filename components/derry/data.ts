import raw from '@/constants/derry-portfolio.json';
export type Pair = [string,string];
export type AlbumCard = {title:string;date?:string;cover:string;link:string};
export type PhotoSection = {title:string;subtitle?:string;photos:string[]};
export type TrelloWorkLog = {
  overview: string;
  projects: {
    number: number;
    title: string;
    status: string;
    date: string;
    dateLabel: string;
    thumbnail?: { src: string; alt: string };
    fallback?: string;
  }[];
};
export type Block = {
  h: string;
  p?: string;
  ph?: number;
  imgs?: (string | Pair)[];
  stats?: Pair[];
  links?: Pair[];
  embed?: {
    src?: string;
    w?: number;
    tiktok?: string;
  };
  folders?: Pair[];
  videos?: string[];
  badges?: Pair[];
  certificates?: Pair[];
  featuredAward?: {title:string;distinction:string;period:string;reward:string;media:Pair[]};
  photos?: string[];
  photoSections?: PhotoSection[];
  albums?: AlbumCard[];
  more?: Pair;
  pdf?: string;
  items?: Pair[];
  trello?: TrelloWorkLog;
  lensflow?: boolean;
  videoEditor?: boolean;
};
export type Chapter = {n:string; c:string; logo:string; blocks:Block[]};
const sourcePortfolio = raw as unknown as {name:string;school:string;period:string;background:string;links:Pair[];chapters:Chapter[]};

// Add only user-reported activity titles. Preserve all existing JSON content.
// No issuer, date, credential ID, completion claim, image or URL is inferred.
const reportedActivities = [
  {parent:'Professional Development & Achievements', title:'Pilot Drone Certification'},
  {parent:'Projects & Courses', title:'Mitigating Workplace Stress'},
];
const normalize = (value:string) => value.trim().toLowerCase();
export const portfolio = {
  ...sourcePortfolio,
  chapters: sourcePortfolio.chapters.map(chapter => {
    // Keep the original YouTube IDs in the source JSON; replace only the Scope video view.
    if(normalize(chapter.n)==='scope') return {...chapter,blocks:chapter.blocks.map(block=>
      ['video','video editor'].includes(normalize(block.h))
        ? {...block,h:'Video Editor',videoEditor:true}
        : block)};
    if(normalize(chapter.n)!=='highlights') return chapter;
    let blocks = chapter.blocks;
    for(const activity of reportedActivities){
      const title = normalize(activity.title);
      const exists = blocks.some(block => normalize(block.h)===title ||
        [...(block.links??[]), ...(block.folders??[]), ...(block.badges??[])].some(pair=>normalize(pair[0])===title));
      if(exists) continue;
      blocks = blocks.map(block => normalize(block.h)===normalize(activity.parent)
        ? {...block,links:[...(block.links??[]),[activity.title,''] as Pair]}
        : block);
    }
    const lensflow: Block = {h:'MWS LensFlow Media Hub',lensflow:true};
    return {...chapter,blocks:[lensflow,...blocks.filter(block=>!block.lensflow && normalize(block.h)!==normalize(lensflow.h))]};
  }),
};
export const worlds = [
  {id:'social',accent:'#c99dff',subtitle:'Reach, engagement, and performance across digital channels.'},
  {id:'scope',accent:'#ff9393',subtitle:'Documents, design, video production, and Passion Connection teaching.'},
  {id:'highlights',accent:'#f2d68a',subtitle:'This semester’s training, projects, and achievements.'},
  {id:'gallery',accent:'#7ee5b4',subtitle:'Selected albums and moments from July–December 2026 at Millennia.'},
];
