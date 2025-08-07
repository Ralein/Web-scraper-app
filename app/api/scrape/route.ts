import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const url = searchParams.get('url')

  if (!url) {
    return NextResponse.json({ error: 'URL parameter is required' }, { status: 400 })
  }

  try {
    const urlObj = new URL(url)
    
    if (isYouTubeUrl(url)) {
      return await scrapeYouTube(url)
    }
    
    // Regular web scraping for non-YouTube URLs (existing code)
    let scrapedData = null
    
    try {
      scrapedData = await directScrape(url)
    } catch (error) {
      console.log('Direct scrape failed, trying proxy method...')
    }
    
    if (!scrapedData) {
      try {
        scrapedData = await proxyScrape(url)
      } catch (error) {
        console.log('Proxy scrape failed, trying metadata extraction...')
      }
    }
    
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

function isYouTubeUrl(url: string): boolean {
  const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be|m\.youtube\.com)\/.+/
  return youtubeRegex.test(url)
}

interface YouTubeVideoInfo {
  title?: string
  description?: string
  channelName?: string
  channelId?: string
  viewCount?: number
  duration?: number
  publishDate?: string
}

interface TranscriptSegment {
  start: number
  dur: number
  text: string
}

async function scrapeYouTube(url: string) {
  try {
    const videoId = extractYouTubeVideoId(url)
    if (!videoId) {
      throw new Error('Invalid YouTube URL - could not extract video ID')
    }

    console.log(`Processing YouTube video: ${videoId}`)

    // Get video metadata from YouTube's oEmbed API
    let videoMetadata: any = {}
    try {
      const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`
      const oembedResponse = await fetch(oembedUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      })
      
      if (oembedResponse.ok) {
        videoMetadata = await oembedResponse.json()
      }
    } catch (error) {
      console.log('oEmbed API failed:', error)
    }

    // Get transcript using improved methods
    let transcript = ''
    let transcriptSegments: TranscriptSegment[] = []
    let transcriptError = ''
    
    try {
      const transcriptData = await getYouTubeTranscript(videoId)
      transcript = transcriptData.text
      transcriptSegments = transcriptData.segments
      console.log(`Transcript extracted successfully: ${transcript.length} characters`)
    } catch (error) {
      transcriptError = error instanceof Error ? error.message : 'Failed to get transcript'
      console.log('Transcript extraction failed:', transcriptError)
    }

    // Get additional video info
    let additionalInfo: YouTubeVideoInfo = {}
    try {
      additionalInfo = await scrapeYouTubePage(url)
    } catch (error) {
      console.log('Failed to scrape YouTube page:', error)
    }

    const title = videoMetadata.title || additionalInfo.title || `YouTube Video ${videoId}`
    const description = additionalInfo.description || 'YouTube video content'
    const author = videoMetadata.author_name || additionalInfo.channelName || 'Unknown Channel'
    
    // Create comprehensive text content
    let textContent = ''
    if (transcript) {
      textContent = `Video Title: ${title}\nChannel: ${author}\n\n=== TRANSCRIPT ===\n${transcript}`
    } else {
      textContent = `This YouTube video (${videoId}) ${transcriptError ? `could not be transcribed: ${transcriptError}` : 'does not have an available transcript'}.\n\nVideo Title: ${title}\nChannel: ${author}\n\nTo view the video content, please visit the original URL.`
    }
    
    const wordCount = transcript ? transcript.split(/\s+/).filter(word => word.length > 0).length : 0
    const keywords = extractKeywordsFromText(transcript + ' ' + title + ' ' + description)

    return NextResponse.json({
      id: Date.now().toString(),
      url,
      title,
      description,
      author,
      canonicalUrl: url,
      language: 'en',
      textContent,
      wordCount,
      headings: [
        { level: 'h1', text: title },
        { level: 'h2', text: `By ${author}` },
        ...(transcript ? [{ level: 'h3', text: 'Video Transcript' }] : [])
      ],
      images: [
        {
          src: videoMetadata.thumbnail_url || `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
          alt: `Thumbnail for ${title}`
        },
        {
          src: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
          alt: `High quality thumbnail for ${title}`
        }
      ],
      links: [
        { href: url, text: 'Watch on YouTube' },
        ...(additionalInfo.channelId ? [{ href: `https://youtube.com/channel/${additionalInfo.channelId}`, text: `${author} Channel` }] : [])
      ],
      keywords,
      videoId,
      duration: additionalInfo.duration || null,
      viewCount: additionalInfo.viewCount || null,
      publishDate: additionalInfo.publishDate || null,
      transcript: transcript || null,
      transcriptSegments: transcriptSegments.length > 0 ? transcriptSegments : null,
      transcriptError: transcriptError || null,
      scrapedAt: new Date(),
      isFavorite: false,
      isYouTubeVideo: true,
    })
  } catch (error) {
    throw new Error(`Failed to process YouTube video: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

function extractYouTubeVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|m\.youtube\.com\/watch\?v=)([^&\n?#]+)/,
    /youtube\.com\/watch\?.*v=([^&\n?#]+)/
  ]
  
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match && match[1]) {
      // Clean up video ID (remove any extra parameters)
      return match[1].split('&')[0].split('#')[0].split('?')[0]
    }
  }
  
  return null
}

async function getYouTubeTranscript(videoId: string): Promise<{ text: string; segments: TranscriptSegment[] }> {
  const methods = [
    () => extractTranscriptFromVideoPage(videoId),
    () => tryTranscriptAPI(videoId, 'en'),
    () => tryTranscriptAPI(videoId, 'en-US'),
    () => tryTranscriptAPI(videoId, ''), // Try without language code
    () => tryAutoGeneratedTranscript(videoId)
  ]

  for (let i = 0; i < methods.length; i++) {
    try {
      console.log(`Trying transcript method ${i + 1}/${methods.length}`)
      const result = await methods[i]()
      if (result && result.text && result.text.trim().length > 0) {
        console.log(`Method ${i + 1} successful`)
        return result
      }
    } catch (error) {
      console.log(`Method ${i + 1} failed:`, error instanceof Error ? error.message : 'Unknown error')
      continue
    }
  }

  throw new Error('No transcript available. The video may not have captions enabled, may be restricted, or may be too new.')
}

async function extractTranscriptFromVideoPage(videoId: string): Promise<{ text: string; segments: TranscriptSegment[] }> {
  const pageUrl = `https://www.youtube.com/watch?v=${videoId}`
  const response = await fetch(pageUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
      'Cache-Control': 'no-cache'
    }
  })
  
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`)
  }

  const html = await response.text()
  
  // Multiple regex patterns to find captions data
  const patterns = [
    /"captions":\s*({.+?}),"videoDetails":/,
    /"playerCaptionsTracklistRenderer":\s*({.+?}),/,
    /ytInitialPlayerResponse\s*=\s*({.+?});/
  ]

  for (const pattern of patterns) {
    try {
      const match = html.match(pattern)
      if (match) {
        let captionsData
        if (pattern === patterns[2]) {
          // Full player response
          const playerResponse = JSON.parse(match[1])
          captionsData = playerResponse?.captions
        } else {
          captionsData = JSON.parse(match[1])
        }

        const result = await extractTranscriptFromCaptionsData(captionsData)
        if (result) {
          return result
        }
      }
    } catch (error) {
      console.log('Pattern matching error:', error)
      continue
    }
  }

  throw new Error('No captions data found in video page')
}

async function extractTranscriptFromCaptionsData(captionsData: any): Promise<{ text: string; segments: TranscriptSegment[] } | null> {
  const tracklist = captionsData?.playerCaptionsTracklistRenderer
  if (!tracklist || !tracklist.captionTracks) {
    return null
  }

  const captionTracks = tracklist.captionTracks
  
  // Prioritize tracks: English manual > English auto > Any manual > Any auto
  const prioritizedTracks = [
    ...captionTracks.filter((t: any) => t.languageCode?.startsWith('en') && t.kind !== 'asr'),
    ...captionTracks.filter((t: any) => t.languageCode?.startsWith('en') && t.kind === 'asr'),
    ...captionTracks.filter((t: any) => t.kind !== 'asr'),
    ...captionTracks.filter((t: any) => t.kind === 'asr')
  ]

  for (const track of prioritizedTracks) {
    if (track.baseUrl) {
      try {
        const transcriptUrl = track.baseUrl.includes('fmt=json3') ? track.baseUrl : `${track.baseUrl}&fmt=json3`
        const response = await fetch(transcriptUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        })
        
        if (response.ok) {
          const data = await response.text()
          
          // Try JSON3 format first
          if (transcriptUrl.includes('fmt=json3')) {
            try {
              const result = parseJSON3Transcript(data)
              if (result) return result
            } catch (error) {
              console.log('JSON3 parsing failed, trying XML')
            }
          }
          
          // Fallback to XML parsing
          const result = parseTranscriptXML(data)
          if (result) return result
        }
      } catch (error) {
        console.log('Track processing error:', error)
        continue
      }
    }
  }

  return null
}

function parseJSON3Transcript(jsonData: string): { text: string; segments: TranscriptSegment[] } | null {
  try {
    const data = JSON.parse(jsonData)
    if (!data.events) return null

    const segments: TranscriptSegment[] = []
    let fullText = ''

    for (const event of data.events) {
      if (event.segs) {
        for (const seg of event.segs) {
          if (seg.utf8) {
            const text = seg.utf8.trim()
            if (text) {
              segments.push({
                start: event.tStartMs / 1000,
                dur: event.dDurationMs / 1000,
                text: text
              })
              fullText += text + ' '
            }
          }
        }
      }
    }

    if (fullText.trim()) {
      return {
        text: fullText.trim(),
        segments
      }
    }
  } catch (error) {
    console.log('JSON3 parsing error:', error)
  }
  
  return null
}

function parseTranscriptXML(xml: string): { text: string; segments: TranscriptSegment[] } | null {
  try {
    const textMatches = xml.match(/<text[^>]*start="([^"]*)"[^>]*dur="([^"]*)"[^>]*>(.*?)<\/text>/g)
    if (!textMatches) {
      // Try simpler pattern
      const simpleMatches = xml.match(/<text[^>]*>(.*?)<\/text>/g)
      if (simpleMatches) {
        const transcript = simpleMatches
          .map(match => {
            const textContent = match.replace(/<text[^>]*>/, '').replace(/<\/text>/, '')
            return decodeHtmlEntities(textContent).trim()
          })
          .filter(text => text.length > 0)
          .join(' ')
        
        if (transcript) {
          return {
            text: transcript,
            segments: []
          }
        }
      }
      return null
    }
    
    const segments: TranscriptSegment[] = []
    let fullText = ''
    
    for (const match of textMatches) {
      const startMatch = match.match(/start="([^"]*)"/)
      const durMatch = match.match(/dur="([^"]*)"/)
      const textMatch = match.match(/<text[^>]*>(.*?)<\/text>/)
      
      if (textMatch) {
        const text = decodeHtmlEntities(textMatch[1]).trim()
        if (text) {
          const start = startMatch ? parseFloat(startMatch[1]) : 0
          const dur = durMatch ? parseFloat(durMatch[1]) : 0
          
          segments.push({ start, dur, text })
          fullText += text + ' '
        }
      }
    }
    
    if (fullText.trim()) {
      return {
        text: fullText.trim(),
        segments
      }
    }
  } catch (error) {
    console.log('XML parsing error:', error)
  }
  
  return null
}

async function tryTranscriptAPI(videoId: string, lang: string): Promise<{ text: string; segments: TranscriptSegment[] }> {
  const apiUrl = lang 
    ? `https://www.youtube.com/api/timedtext?lang=${lang}&v=${videoId}&fmt=json3`
    : `https://www.youtube.com/api/timedtext?v=${videoId}&fmt=json3`
  
  const response = await fetch(apiUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
  })
  
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`)
  }
  
  const data = await response.text()
  
  // Try JSON3 format first
  let result = parseJSON3Transcript(data)
  if (result) return result
  
  // Fallback to XML
  result = parseTranscriptXML(data)
  if (result) return result
  
  throw new Error('No valid transcript data found')
}

async function tryAutoGeneratedTranscript(videoId: string): Promise<{ text: string; segments: TranscriptSegment[] }> {
  const urls = [
    `https://www.youtube.com/api/timedtext?lang=en&v=${videoId}&fmt=json3&kind=asr`,
    `https://www.youtube.com/api/timedtext?v=${videoId}&fmt=json3&kind=asr`,
    `https://www.youtube.com/api/timedtext?lang=en-US&v=${videoId}&fmt=json3&kind=asr`
  ]
  
  for (const url of urls) {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      })
      
      if (response.ok) {
        const data = await response.text()
        const result = parseJSON3Transcript(data) || parseTranscriptXML(data)
        if (result) return result
      }
    } catch (error) {
      continue
    }
  }
  
  throw new Error('No auto-generated transcript available')
}

function decodeHtmlEntities(text: string): string {
  const entities: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&#x27;': "'",
    '&#x2F;': '/',
    '&#x60;': '`',
    '&#x3D;': '='
  }
  
  return text.replace(/&[#\w\d]+;/g, (entity) => {
    return entities[entity] || entity
  })
}

async function scrapeYouTubePage(url: string): Promise<YouTubeVideoInfo> {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    })
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    
    const html = await response.text()
    
    // Extract from structured data
    const structuredDataMatch = html.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)
    if (structuredDataMatch) {
      try {
        const structuredData = JSON.parse(structuredDataMatch[1])
        if (structuredData['@type'] === 'VideoObject') {
          return {
            title: structuredData.name,
            description: structuredData.description,
            channelName: structuredData.author?.name,
            duration: structuredData.duration ? parseDuration(structuredData.duration) : undefined,
            publishDate: structuredData.uploadDate
          }
        }
      } catch (error) {
        console.log('Structured data parsing failed:', error)
      }
    }
    
    // Fallback to regex extraction
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/) || 
                      html.match(/"title":"([^"]+)"/)
    const title = titleMatch ? titleMatch[1].replace(' - YouTube', '').trim() : undefined
    
    const descMatch = html.match(/"shortDescription":"([^"]+)"/) ||
                     html.match(/<meta name="description" content="([^"]+)"/)
    const description = descMatch ? descMatch[1].trim() : undefined
    
    const channelMatch = html.match(/"ownerChannelName":"([^"]+)"/) ||
                        html.match(/"author":"([^"]+)"/)
    const channelName = channelMatch ? channelMatch[1].trim() : undefined
    
    const channelIdMatch = html.match(/"channelId":"([^"]+)"/) ||
                          html.match(/"ownerChannelId":"([^"]+)"/)
    const channelId = channelIdMatch ? channelIdMatch[1].trim() : undefined
    
    const viewMatch = html.match(/"viewCount":"([^"]+)"/)
    const viewCount = viewMatch ? parseInt(viewMatch[1]) : undefined
    
    const durationMatch = html.match(/"lengthSeconds":"([^"]+)"/)
    const duration = durationMatch ? parseInt(durationMatch[1]) : undefined
    
    const publishMatch = html.match(/"publishDate":"([^"]+)"/)
    const publishDate = publishMatch ? publishMatch[1] : undefined
    
    return {
      title,
      description,
      channelName,
      channelId,
      viewCount,
      duration,
      publishDate
    }
  } catch (error) {
    throw new Error(`Failed to scrape YouTube page: ${error}`)
  }
}

function parseDuration(duration: string): number | undefined {
  // Parse ISO 8601 duration (PT4M13S) to seconds
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!match) return undefined
  
  const hours = parseInt(match[1] || '0')
  const minutes = parseInt(match[2] || '0')
  const seconds = parseInt(match[3] || '0')
  
  return hours * 3600 + minutes * 60 + seconds
}

function extractKeywordsFromText(text: string): string[] {
  if (!text) return []
  
  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 3)
  
  const wordCount: Record<string, number> = {}
  words.forEach(word => {
    wordCount[word] = (wordCount[word] || 0) + 1
  })
  
  return Object.entries(wordCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 20)
    .map(([word]) => word)
}

// Keep existing functions for non-YouTube scraping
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
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)
  const title = titleMatch ? titleMatch[1].trim() : new URL(url).hostname
  
  const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i) ||
                   html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i)
  const description = descMatch ? descMatch[1].trim() : ''
  
  const authorMatch = html.match(/<meta[^>]*name=["']author["'][^>]*content=["']([^"']+)["']/i)
  const author = authorMatch ? authorMatch[1].trim() : ''
  
  let textContent = html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<nav[^>]*>[\s\S]*?<\/nav>/gi, '')
    .replace(/<header[^>]*>[\s\S]*?<\/header>/gi, '')
    .replace(/<footer[^>]*>[\s\S]*?<\/footer>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  
  if (textContent.length > 10000) {
    textContent = textContent.substring(0, 10000) + '...'
  }
  
  const wordCount = textContent.split(/\s+/).filter(word => word.length > 0).length
  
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