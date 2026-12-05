export interface Character {
  id: string;
  name: string;
  role: string;
  japaneseName?: string;
  description: string;
  imageUrl: string;
  traits: string[];
}

export interface MangaPage {
  id: string;
  pageNumber: number;
  title: string;
  imageUrl: string;
  description?: string;
}

export interface ProjectWork {
  id: string;
  title: string;
  japaneseTitle?: string;
  tagline: string;
  synopsis: string;
  coverImage: string;
  bannerImage: string;
  genre: string[];
  status: 'Obra Principal' | 'Em Desenvolvimento' | 'Conceito';
  characters: Character[];
  pages: MangaPage[];
  pdfPath?: string;
  amazonUrl?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Capas de mangás' | 'Personagens originais' | 'Ilustrações' | 'Páginas de HQ' | 'Artes conceituais' | 'Projetos em desenvolvimento';
  imageUrl: string;
  aspectRatio: 'vertical' | 'horizontal' | 'square';
  description: string;
  tags: string[];
}

export interface CreativeStep {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  details: string[];
  iconName: string;
}

export interface SocialChannel {
  name: string;
  platform: 'YouTube' | 'TikTok' | 'Kwai' | 'GitHub' | 'Instagram';
  url: string;
  handle: string;
  description: string;
  isPrimary?: boolean;
  ctaText: string;
}

export interface SlideItem {
  id: string;
  slideNumber: number;
  title: string;
  imageUrl: string;
  description: string;
}
export type FatecSubject =
  | 'Bancos de Dados & SQL'
  | 'Engenharia de Software & Modelagem'
  | 'Design Digital & Front-End'
  | 'Programação Web & Back-End'
  | 'Inteligência Artificial & Computação Visual'
  | 'Segurança da Informação & Redes'
  | 'Encontrabilidade & Arquitetura da Informação'
  | 'Lógica de Programação & Algoritmos';

export interface FatecProject {
  id: string;
  title: string;
  subtitle: string;
  category: FatecSubject;
  subject: string;
  professor?: string;
  semester?: string;
  course: string;
  institution: string;
  author: string;
  description: string;
  highlights: string[];
  technologies: string[];
  codeSnippet?: string;
  codeLanguage?: string;
  diagramImage?: string;
  galleryImages?: string[];
  pdfPath?: string;
  extraPdfs?: { label: string; path: string }[];
  githubUrl?: string;
  date?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  badge: string;
  description: string;
  contributions: string[];
  iconName: string;
  imageUrl?: string;
}

export type TabKey = 'sobre' | 'obras' | 'fatec' | 'processo' | 'redes';


