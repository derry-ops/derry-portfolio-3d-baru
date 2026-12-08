import raw from '@/constants/derry-portfolio.json';
export type Pair = [string,string];
export type Block = {
  h:string; p?:string; ph?:number; imgs?:string[]; stats?:Pair[]; links?:Pair[];
  embed?:{src?:string; w?:number; tiktok?:string}; folders?:Pair[]; videos?:string[];
  badges?:Pair[]; items?:Pair[]; pdf?:string; photos?:string[]; more?:Pair;
};
export type Chapter = {n:string; c:string; logo:string; blocks:Block[]};
export const portfolio = raw as unknown as {name:string;school:string;period:string;background:string;links:Pair[];chapters:Chapter[]};
export const worlds = [
  {id:'social',accent:'#c99dff',tag:'01 / SIGNAL',subtitle:'Jangkauan, interaksi, dan performa kanal digital.'},
  {id:'scope',accent:'#ff9393',tag:'02 / ARCHIVE',subtitle:'Dokumen, desain, dan produksi video.'},
  {id:'highlights',accent:'#f2d68a',tag:'03 / IMPACT',subtitle:'Pembelajaran, proyek, dan pencapaian semester ini.'},
  {id:'gallery',accent:'#7ee5b4',tag:'04 / MEMORY',subtitle:'Potret kegiatan dan momen dari Millennia.'},
];
