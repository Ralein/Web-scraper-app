// Web scraper service - handles URL scraping and content extraction
import { ScrapedData, ImageData, LinkData, HeadingData } from './types'

class WebScraperService {
  async scrapeUrl(url: string): Promise<ScrapedData> {
    try {
      // Validate URL format
      const urlObj = new URL(url)
      
      // Check if it's a valid HTTP/HTTPS URL
      if (!['http:', 'https:'].includes(urlObj.protocol)) {
        throw new Error('Only HTTP and HTTPS URLs are supported')
      }
      
      const response = await fetch(`/api/scrape?url=${encodeURIComponent(url)}`)
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `Server error: ${response.status}`)
      }
      
      const data = await response.json()
      return data
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('Invalid URL')) {
        throw new Error('Please enter a valid URL (e.g., https://example.com)')
      }
      
      if (error instanceof Error) {
        throw error
      }
      
      throw new Error('An unexpected error occurred while scraping the URL')
    }
  }

  private async clientSideScrape(url: string): Promise<ScrapedData> {
    try {
      // This is a simplified client-side scraping approach
      // In production, you'd want to use a proper backend scraper
      const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`
      const response = await fetch(proxyUrl)
      const data = await response.json()
      
      if (!data.contents) {
        throw new Error('Failed to fetch page content')
      }

      return this.parseHtmlContent(data.contents, url)
    } catch (error) {
      throw new Error('Unable to scrape this URL. The site may block scraping or require a backend service.')
    }
  }

  private parseHtmlContent(html: string, url: string): ScrapedData {
    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')
    
    // Extract basic metadata
    const title = doc.querySelector('title')?.textContent || 
                  doc.querySelector('meta[property="og:title"]')?.getAttribute('content') || 
                  'Untitled'
    
    const description = doc.querySelector('meta[name="description"]')?.getAttribute('content') ||
                       doc.querySelector('meta[property="og:description"]')?.getAttribute('content') ||
                       ''
    
    const author = doc.querySelector('meta[name="author"]')?.getAttribute('content') ||
                   doc.querySelector('meta[property="article:author"]')?.getAttribute('content') ||
                   ''

    const canonicalUrl = doc.querySelector('link[rel="canonical"]')?.getAttribute('href') || url
    
    const language = doc.documentElement.lang || 
                     doc.querySelector('meta[http-equiv="content-language"]')?.getAttribute('content') ||
                     'en'

    // Extract text content
    const textContent = this.extractTextContent(doc)
    const wordCount = textContent.split(/\s+/).filter(word => word.length > 0).length

    // Extract headings
    const headings = this.extractHeadings(doc)

    // Extract images
    const images = this.extractImages(doc, url)

    // Extract links
    const links = this.extractLinks(doc, url)

    // Extract keywords (simple approach)
    const keywords = this.extractKeywords(textContent, title)

    return {
      id: Date.now().toString(),
      url,
      title: title.trim(),
      description: description.trim(),
      author: author.trim(),
      canonicalUrl,
      language,
      textContent: textContent.trim(),
      wordCount,
      headings,
      images,
      links,
      keywords,
      scrapedAt: new Date(),
      isFavorite: false,
    }
  }

  private extractTextContent(doc: Document): string {
    // Remove script and style elements
    const scripts = doc.querySelectorAll('script, style, nav, header, footer, aside')
    scripts.forEach(el => el.remove())

    // Get main content areas
    const contentSelectors = [
      'main',
      'article',
      '[role="main"]',
      '.content',
      '.post-content',
      '.entry-content',
      '.article-content',
      'body'
    ]

    let content = ''
    for (const selector of contentSelectors) {
      const element = doc.querySelector(selector)
      if (element) {
        content = element.textContent || ''
        break
      }
    }

    // Clean up the text
    return content
      .replace(/\s+/g, ' ')
      .replace(/\n\s*\n/g, '\n\n')
      .trim()
  }

  private extractHeadings(doc: Document): HeadingData[] {
    const headings: HeadingData[] = []
    const headingElements = doc.querySelectorAll('h1, h2, h3, h4, h5, h6')
    
    headingElements.forEach(heading => {
      const text = heading.textContent?.trim()
      if (text) {
        headings.push({
          level: heading.tagName.toLowerCase() as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6',
          text,
        })
      }
    })

    return headings
  }

  private extractImages(doc: Document, baseUrl: string): ImageData[] {
    const images: ImageData[] = []
    const imgElements = doc.querySelectorAll('img')
    
    imgElements.forEach(img => {
      const src = img.getAttribute('src')
      if (src) {
        const absoluteSrc = this.resolveUrl(src, baseUrl)
        const alt = img.getAttribute('alt') || ''
        
        // Filter out very small images (likely icons/tracking pixels)
        const width = parseInt(img.getAttribute('width') || '0')
        const height = parseInt(img.getAttribute('height') || '0')
        
        if (width < 50 && height < 50 && (width > 0 || height > 0)) {
          return // Skip small images
        }

        images.push({
          src: absoluteSrc,
          alt: alt.trim(),
        })
      }
    })

    return images
  }

  private extractLinks(doc: Document, baseUrl: string): LinkData[] {
    const links: LinkData[] = []
    const linkElements = doc.querySelectorAll('a[href]')
    
    linkElements.forEach(link => {
      const href = link.getAttribute('href')
      const text = link.textContent?.trim()
      
      if (href && text && href !== '#') {
        const absoluteHref = this.resolveUrl(href, baseUrl)
        links.push({
          href: absoluteHref,
          text,
        })
      }
    })

    return links
  }

  private extractKeywords(text: string, title: string): string[] {
    // Simple keyword extraction
    const words = (text + ' ' + title)
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 3)

    // Count word frequency
    const wordCount: Record<string, number> = {}
    words.forEach(word => {
      wordCount[word] = (wordCount[word] || 0) + 1
    })

    // Get top keywords
    const keywords = Object.entries(wordCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 20)
      .map(([word]) => word)

    return keywords
  }

  private resolveUrl(url: string, baseUrl: string): string {
    try {
      return new URL(url, baseUrl).href
    } catch {
      return url
    }
  }
}

export const webScraperService = new WebScraperService()
