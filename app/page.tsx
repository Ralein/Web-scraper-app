'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Globe, Search, Download, Eye, Zap, Image, FileText, LinkIcon, AlertCircle, CheckCircle, Info, Play, Brain } from 'lucide-react'
import { ScrapedContent } from '@/components/scraped-content'
import { useWebScraper } from '@/hooks/use-web-scraper'
import Link from 'next/link'

export default function HomePage() {
  const [url, setUrl] = useState('')
  const { scrapeUrl, isLoading, scrapedData, error, clearError } = useWebScraper()

  const handleScrape = async () => {
    if (!url.trim()) return
    
    clearError()
    
    // Ensure URL has protocol
    let formattedUrl = url.trim()
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = `https://${formattedUrl}`
    }
    
    await scrapeUrl(formattedUrl)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleScrape()
    }
  }

  const testUrls = [
    'https://example.com',
    'https://httpbin.org/html',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://youtu.be/jNQXAC9IVRw'
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Brain className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold">Flipd</h1>
              <Badge variant="secondary">Web Scraper + YouTube</Badge>
            </div>
            <nav className="flex items-center space-x-4">
              <Link href="/dashboard">
                <Button variant="ghost">Dashboard</Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Extract Content from Any Website or YouTube Video</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Paste any URL to extract text, images, metadata, and design elements. 
            For YouTube videos, get transcripts and video information with AI-powered insights.
          </p>

          {/* URL Input */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <LinkIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Enter website URL or YouTube link (e.g., https://youtube.com/watch?v=...)"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="pl-10 h-12 text-lg"
                  disabled={isLoading}
                />
              </div>
              <Button 
                onClick={handleScrape} 
                disabled={!url.trim() || isLoading}
                size="lg"
                className="h-12 px-8"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    {url.includes('youtube.com') || url.includes('youtu.be') ? 'Extracting...' : 'Scraping...'}
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4 mr-2" />
                    Extract Content
                  </>
                )}
              </Button>
            </div>
            
            {/* Test URLs */}
            <div className="mt-4">
              <p className="text-sm text-muted-foreground mb-2">Try these test URLs:</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {testUrls.map((testUrl) => (
                  <Button
                    key={testUrl}
                    variant="outline"
                    size="sm"
                    onClick={() => setUrl(testUrl)}
                    disabled={isLoading}
                    className="flex items-center space-x-1"
                  >
                    {testUrl.includes('youtube') && <Play className="h-3 w-3" />}
                    <span>{testUrl.replace('https://', '').substring(0, 20)}...</span>
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-4 gap-6 mb-12">
            <Card className="text-center">
              <CardHeader className="pb-3">
                <FileText className="h-8 w-8 mx-auto text-blue-600 mb-2" />
                <CardTitle className="text-lg">Text Extraction</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Extract and organize all text content, headings, and paragraphs
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader className="pb-3">
                <Play className="h-8 w-8 mx-auto text-red-600 mb-2" />
                <CardTitle className="text-lg">YouTube Transcripts</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Extract video transcripts, metadata, and video information
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader className="pb-3">
                <Image className="h-8 w-8 mx-auto text-green-600 mb-2" />
                <CardTitle className="text-lg">Image Capture</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Download all images with metadata and alt text
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader className="pb-3">
                <Download className="h-8 w-8 mx-auto text-orange-600 mb-2" />
                <CardTitle className="text-lg">Export Options</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Export to PDF, JSON, or save to collections
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <Alert className="mb-8 border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-red-600 dark:text-red-400">
              <strong>Extraction Failed:</strong> {error}
            </AlertDescription>
          </Alert>
        )}

        {/* Success Message */}
        {scrapedData && !error && (
          <Alert className="mb-8 border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
            <CheckCircle className="h-4 w-4" />
            <AlertDescription className="text-green-600 dark:text-green-400">
              <strong>Success!</strong> Content extracted from {
                scrapedData.isYouTubeVideo 
                  ? `YouTube video: ${scrapedData.title}`
                  : new URL(scrapedData.url).hostname
              }
            </AlertDescription>
          </Alert>
        )}

        {/* Info Alert */}
        {!scrapedData && !isLoading && !error && (
          <Alert className="mb-8">
            <Info className="h-4 w-4" />
            <AlertDescription>
              <strong>Supported Content:</strong> Regular websites, YouTube videos (with transcript extraction), 
              and most public web pages. Some sites may block scraping requests.
            </AlertDescription>
          </Alert>
        )}

        {/* Scraped Content Display */}
        {scrapedData && (
          <ScrapedContent data={scrapedData} />
        )}

        {/* Ready State */}
        {!scrapedData && !isLoading && (
          <div className="text-center py-12">
            <div className="flex justify-center space-x-4 mb-4">
              <Globe className="h-16 w-16 text-muted-foreground" />

            </div>
            <h3 className="text-xl font-semibold mb-2">Ready to Extract Content</h3>
            <p className="text-muted-foreground">
              Enter a website URL or YouTube link above to start extracting content, transcripts, images, and metadata
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
