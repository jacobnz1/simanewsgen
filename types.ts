export interface NewsCardState {
  headline: string;
  category: string;
  imageSrc: string | null;
  logoSrc: string | null;
  ctaText: string;
}

export enum AspectRatio {
  SQUARE = '1:1',
  PORTRAIT = '4:5',
  LANDSCAPE = '1.91:1'
}

export interface GeneratedContent {
  headline: string;
  category: string;
}
