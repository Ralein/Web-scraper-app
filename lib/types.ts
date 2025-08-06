export interface ScrapedData {
  id: string
  url: string
  title: string
  description: string
  author: string
  canonicalUrl: string
  language: string
  textContent: string
  wordCount: number
  headings: HeadingData[]
  images: ImageData[]
  links: LinkData[]
  keywords: string[]
  scrapedAt: Date
  isFavorite: boolean
}

export interface ImageData {
  src: string
  alt: string
}

export interface LinkData {
  href: string
  text: string
}

export interface HeadingData {
  level: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  text: string
}

export interface Collection {
  id: string
  name: string
  description: string
  createdAt: Date
  updatedAt: Date
  itemCount: number
}

export interface Document {
  id: string
  name: string
  type: string
  size: string
  content: string
}


export interface TeamMember {
