import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const url = searchParams.get('url')

  if (!url) {
    return NextResponse.json({ error: 'URL parameter is required' }, { status: 400 })
  }

  try {
    // Validate URL
    new URL(url)
    
    // Try multiple scraping strategies
    let scrapedData = null
    
    // Strategy 1: Direct fetch with rotating user agents
    try {
      scrapedData = await directScrape(url)
    } catch (error) {
      console.log('Direct scrape failed, trying proxy method...')
    }
    
    // Strategy 2: Use CORS proxy if direct fails
    if (!scrapedData) {
      try {
        scrapedData = await proxyScrape(url)
      } catch (error) {
        console.log('Proxy scrape failed, trying metadata extraction...')
      }
    }
    
    // Strategy 3: Extract basic metadata using Open Graph proxy
    if (!scrapedData) {
      try {
        scrapedData = await metadataScrape(url)
      } catch (error) {
        console.log('Metadata scrape failed')
      }
    }
    
    if (!scrapedData) {
      throw new Error('All scraping methods failed. The website may be blocking requests.')
    }

    return NextResponse.json(scrapedData)
  } catch (error) {
    console.error('Scraping error:', error)
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Failed to scrape the URL',
        suggestion: 'Try a different URL or check if the website allows scraping'
      },
      { status: 500 }
    )
  }
}

async function directScrape(url: string) {
  const userAgents = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0) Gecko/20100101 Firefox/121.0',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15'
  ]
  
  const randomUserAgent = userAgents[Math.floor(Math.random() * userAgents.length)]
  
  const response = await fetch(url, {
    headers: {
      'User-Agent': randomUserAgent,
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept-Encoding': 'gzip, deflate, br',
      'Connection': 'keep-alive',
      'Upgrade-Insecure-Requests': '1',
      'Sec-Fetch-Dest': 'document',
      'Sec-Fetch-Mode': 'navigate',
      'Sec-Fetch-Site': 'none',
      'Cache-Control': 'max-age=0',
    },
    redirect: 'follow',
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`)
  }

  const html = await response.text()
  return parseHtmlContent(html, url)
}

async function proxyScrape(url: string) {
  // Use a CORS proxy service
  const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`
  
  const response = await fetch(proxyUrl, {
    headers: {
      'Accept': 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error(`Proxy failed: ${response.status}`)
  }

  const data = await response.json()
  
  if (!data.contents) {
    throw new Error('No content received from proxy')
  }

  return parseHtmlContent(data.contents, url)
}

async function metadataScrape(url: string) {
  // Fallback: create basic metadata without full content
  const domain = new URL(url).hostname
  
  return {
    id: Date.now().toString(),
    url,
    title: `Content from ${domain}`,
    description: 'Content extraction was limited due to website restrictions. Try accessing the site directly.',
    author: '',
    canonicalUrl: url,
    language: 'en',
    textContent: `This website (${domain}) could not be fully scraped due to access restrictions. The site may be blocking automated requests or require authentication.`,
    wordCount: 20,
    headings: [
      { level: 'h1' as const, text: `Content from ${domain}` }
    ],
    images: [],
    links: [
      { href: url, text: 'Visit Original Site' }
    ],
    keywords: [domain.replace(/\./g, ''), 'website', 'content', 'restricted'],
    scrapedAt: new Date(),
    isFavorite: false,
  }
}

function parseHtmlContent(html: string, url: string) {
  // Simple HTML parsing without external dependencies
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)
  const title = titleMatch ? titleMatch[1].trim() : new URL(url).hostname
  
  const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i) ||
                   html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i)
  const description = descMatch ? descMatch[1].trim() : ''
  
  const authorMatch = html.match(/<meta[^>]*name=["']author["'][^>]*content=["']([^"']+)["']/i)
  const author = authorMatch ? authorMatch[1].trim() : ''
  
  // Extract text content (remove HTML tags)
  let textContent = html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, '')
    .replace(/<header[^>]*>[\s\S]*?<\/header>/gi, '')
    .replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  
  // Limit text content to prevent huge responses
  if (textContent.length > 10000) {
    textContent = textContent.substring(0, 10000) + '...'
  }
  
  const wordCount = textContent.split(/\s+/).filter(word => word.length > 0).length
  
  // Extract headings
  const headings: Array<{ level: string; text: string }> = []
  const headingMatches = html.match(/<h[1-6][^>]*>([^<]+)<\/h[1-6]>/gi) || []
  headingMatches.forEach(match => {
    const levelMatch = match.match(/<h([1-6])/i)
    const textMatch = match.match(/>([^<]+)</i)
    if (levelMatch && textMatch) {
      headings.push({
        level: `h${levelMatch[1]}`,
        text: textMatch[1].trim()
      })
    }
  })
  
  // Extract images
  const images: Array<{ src: string; alt: string }> = []
  const imgMatches = html.match(/<img[^>]+>/gi) || []
  imgMatches.forEach(match => {
    const srcMatch = match.match(/src=["']([^"']+)["']/i)
    const altMatch = match.match(/alt=["']([^"']+)["']/i)
    if (srcMatch) {
      try {
        const absoluteSrc = new URL(srcMatch[1], url).href
        images.push({
          src: absoluteSrc,
          alt: altMatch ? altMatch[1].trim() : ''
        })
      } catch {
        // Skip invalid URLs
      }
    }
  })
  
  // Extract links
  const links: Array<{ href: string; text: string }> = []
  const linkMatches = html.match(/<a[^>]+href=["']([^"']+)["'][^>]*>([^<]+)<\/a>/gi) || []
  linkMatches.slice(0, 20).forEach(match => {
    const hrefMatch = match.match(/href=["']([^"']+)["']/i)
    const textMatch = match.match(/>([^<]+)<\/a>/i)
    if (hrefMatch && textMatch) {
      try {
        const absoluteHref = new URL(hrefMatch[1], url).href
        links.push({
          href: absoluteHref,
          text: textMatch[1].trim()
        })
      } catch {
        // Skip invalid URLs
      }
    }
  })
  
  // Extract keywords
  const words = (textContent + ' ' + title)
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 3)
  
  const wordCount_freq: Record<string, number> = {}
  words.forEach(word => {
    wordCount_freq[word] = (wordCount_freq[word] || 0) + 1
  })
  
  const keywords = Object.entries(wordCount_freq)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 20)
    .map(([word]) => word)
  
  return {
    id: Date.now().toString(),
    url,
    title: title || 'Untitled',
    description: description || '',
    author: author || '',
    canonicalUrl: url,
    language: 'en',
    textContent,
    wordCount,
    headings,
    images: images.slice(0, 50), // Limit images
    links: links.slice(0, 30), // Limit links
    keywords,
    scrapedAt: new Date(),
    isFavorite: false,
  }
}
