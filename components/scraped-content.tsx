'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Globe, ImageIcon, FileText, Code, Download, Copy, ExternalLink, Heart, Share, Play, Clock, Eye, User, AlertTriangle } from 'lucide-react'
import { ScrapedData } from '@/lib/types'
import { ImageGallery } from '@/components/image-gallery'
import { ContentAnalysis } from '@/components/content-analysis'
import { YouTubeTranscript } from './youtube-transcript'

interface ScrapedContentProps {
  data: ScrapedData
  showFullContent?: boolean
}

export function ScrapedContent({ data, showFullContent = false }: ScrapedContentProps) {
  const [activeTab, setActiveTab] = useState('overview')
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copying' | 'copied'>('idle')

  const handleCopyText = async () => {
    if (!data.textContent) return
    
    setCopyStatus('copying')
    try {
      await navigator.clipboard.writeText(data.textContent)
      setCopyStatus('copied')
      setTimeout(() => setCopyStatus('idle'), 2000)
    } catch (error) {
      console.error('Failed to copy text:', error)
      setCopyStatus('idle')
    }
  }

  const handleDownload = () => {
    try {
      const content = JSON.stringify(data, null, 2)
      const blob = new Blob([content], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${sanitizeFilename(data.title)}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Failed to download data:', error)
    }
  }

  const sanitizeFilename = (filename: string): string => {
    return filename.replace(/[^a-z0-9\s-_.]/gi, '_').toLowerCase().substring(0, 100)
  }

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  const formatViewCount = (count: number): string => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M views`
    } else if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K views`
    }
    return `${count} views`
  }

  const getHostname = (url: string): string => {
    try {
      return new URL(url).hostname
    } catch (error) {
      return url
    }
  }

  const formatDate = (dateString: string | undefined): string => {
    if (!dateString) return 'N/A'
    try {
      return new Date(dateString).toLocaleDateString()
    } catch {
      return dateString
    }
  }

  // Safe access to data properties with defaults
  const safeData = {
    ...data,
    keywords: data.keywords || [],
    images: data.images || [],
    links: data.links || [],
    headings: data.headings || [],
    textContent: data.textContent || '',
    wordCount: data.wordCount || 0,
    title: data.title || 'Untitled',
    description: data.description || '',
    author: data.author || 'Unknown'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                {safeData.isYouTubeVideo ? (
                  <Play className="h-4 w-4 text-red-600" />
                ) : (
                  <Globe className="h-4 w-4 text-muted-foreground" />
                )}
                <a 
                  href={safeData.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline flex items-center"
                >
                  {safeData.isYouTubeVideo ? 'YouTube Video' : getHostname(safeData.url)}
                  <ExternalLink className="h-3 w-3 ml-1" />
                </a>
                {safeData.isYouTubeVideo && (
                  <Badge variant="destructive" className="bg-red-600">
                    YouTube
                  </Badge>
                )}
              </div>
              <CardTitle className="text-2xl mb-2">{safeData.title}</CardTitle>
              {safeData.description && (
                <p className="text-muted-foreground">{safeData.description}</p>
              )}
              
              {/* YouTube-specific metadata */}
              {safeData.isYouTubeVideo && (
                <div className="flex flex-wrap gap-4 mt-3 text-sm text-muted-foreground">
                  {safeData.author && (
                    <div className="flex items-center space-x-1">
                      <User className="h-3 w-3" />
                      <span>{safeData.author}</span>
                    </div>
                  )}
                  {safeData.duration && (
                    <div className="flex items-center space-x-1">
                      <Clock className="h-3 w-3" />
                      <span>{formatDuration(safeData.duration)}</span>
                    </div>
                  )}
                  {safeData.viewCount && (
                    <div className="flex items-center space-x-1">
                      <Eye className="h-3 w-3" />
                      <span>{formatViewCount(safeData.viewCount)}</span>
                    </div>
                  )}
                </div>
              )}
              
              {safeData.keywords.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {safeData.keywords.slice(0, 5).map((keyword, index) => (
                    <Badge key={`keyword-${index}`} variant="secondary">{keyword}</Badge>
                  ))}
                  {safeData.keywords.length > 5 && (
                    <Badge variant="outline">+{safeData.keywords.length - 5} more</Badge>
                  )}
                </div>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="icon" title="Like">
                <Heart className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" title="Share">
                <Share className="h-4 w-4" />
              </Button>
              <Button variant="outline" onClick={handleDownload} title="Export data">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Transcript Error Alert for YouTube */}
      {safeData.isYouTubeVideo && safeData.transcriptError && (
        <Alert className="border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-yellow-600 dark:text-yellow-400">
            <strong>Transcript Note:</strong> {safeData.transcriptError}
          </AlertDescription>
        </Alert>
      )}

      {/* Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className={`grid w-full ${safeData.isYouTubeVideo ? 'grid-cols-6' : 'grid-cols-5'}`}>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="content">
            <FileText className="h-4 w-4 mr-2" />
            {safeData.isYouTubeVideo ? 'Transcript' : 'Content'}
          </TabsTrigger>
          <TabsTrigger value="images">
            <ImageIcon className="h-4 w-4 mr-2" />
            Images ({safeData.images.length})
          </TabsTrigger>
          <TabsTrigger value="metadata">
            <Code className="h-4 w-4 mr-2" />
            Metadata
          </TabsTrigger>
          <TabsTrigger value="analysis">Analysis</TabsTrigger>
          {safeData.isYouTubeVideo && (
            <TabsTrigger value="youtube">
              <Play className="h-4 w-4 mr-2" />
              Video
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <FileText className="h-5 w-5 mr-2" />
                  Content Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Word Count</span>
                  <span className="font-medium">{safeData.wordCount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Characters</span>
                  <span className="font-medium">{safeData.textContent.length.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Headings</span>
                  <span className="font-medium">{safeData.headings.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Links</span>
                  <span className="font-medium">{safeData.links.length}</span>
                </div>
                {safeData.isYouTubeVideo && safeData.duration && (
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Duration</span>
                    <span className="font-medium">{formatDuration(safeData.duration)}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <ImageIcon className="h-5 w-5 mr-2" />
                  Media Content
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Images</span>
                  <span className="font-medium">{safeData.images.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">With Alt Text</span>
                  <span className="font-medium">
                    {safeData.images.filter(img => img?.alt).length}
                  </span>
                </div>
                {safeData.isYouTubeVideo && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Thumbnails</span>
                      <span className="font-medium">{safeData.images.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Transcript</span>
                      <span className="font-medium">
                        {safeData.transcript ? 'Available' : 'Not Available'}
                      </span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  {safeData.isYouTubeVideo ? <Play className="h-5 w-5 mr-2" /> : <Globe className="h-5 w-5 mr-2" />}
                  {safeData.isYouTubeVideo ? 'Video Info' : 'Page Info'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Language</span>
                  <span className="font-medium">{safeData.language || 'en'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Scraped</span>
                  <span className="font-medium">
                    {formatDate(safeData.scrapedAt?.toString())}
                  </span>
                </div>
                {safeData.isYouTubeVideo && safeData.viewCount && (
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Views</span>
                    <span className="font-medium">{formatViewCount(safeData.viewCount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge variant="outline" className="text-green-600">
                    Success
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Preview */}
          <Card>
            <CardHeader>
              <CardTitle>
                {safeData.isYouTubeVideo ? 'Transcript Preview' : 'Content Preview'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-64">
                <div className="prose prose-sm max-w-none">
                  {safeData.textContent ? (
                    <p className="text-muted-foreground">
                      {safeData.textContent.substring(0, 500)}
                      {safeData.textContent.length > 500 && '...'}
                    </p>
                  ) : (
                    <p className="text-muted-foreground italic">No content available</p>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="space-y-4">
          {safeData.isYouTubeVideo ? (
            <YouTubeTranscript data={{
              ...safeData,
              transcript: safeData.transcript || undefined,
              transcriptError: safeData.transcriptError || undefined,
              videoId: safeData.videoId || undefined,
              duration: safeData.duration || undefined,
              viewCount: safeData.viewCount || undefined,
              publishDate: safeData.publishDate || undefined
            }} />
          ) : (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Extracted Content</CardTitle>
                  <Button 
                    variant="outline" 
                    onClick={handleCopyText}
                    disabled={copyStatus === 'copying' || !safeData.textContent}
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    {copyStatus === 'copied' ? 'Copied!' : copyStatus === 'copying' ? 'Copying...' : 'Copy Text'}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="space-y-4">
                    {/* Headings */}
                    {safeData.headings.length > 0 && (
                      <div>
                        <h3 className="font-semibold mb-2">Headings</h3>
                        <div className="space-y-2">
                          {safeData.headings.map((heading, index) => (
                            <div key={`heading-${index}`} className="border-l-2 border-blue-200 pl-3">
                              <Badge variant="outline" className="text-xs mb-1">
                                {heading.level}
                              </Badge>
                              <p className="font-medium">{heading.text}</p>
                            </div>
                          ))}
                        </div>
                        <Separator className="my-4" />
                      </div>
                    )}

                    {/* Full Text Content */}
                    <div>
                      <h3 className="font-semibold mb-2">Full Text</h3>
                      <div className="prose prose-sm max-w-none">
                        {safeData.textContent ? (
                          <div className="whitespace-pre-wrap text-sm">
                            {safeData.textContent}
                          </div>
                        ) : (
                          <p className="text-muted-foreground italic">No text content available</p>
                        )}
                      </div>
                    </div>
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="images" className="space-y-4">
          <ImageGallery images={safeData.images} />
        </TabsContent>

        <TabsContent value="metadata" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>
                {safeData.isYouTubeVideo ? 'Video Metadata' : 'Page Metadata'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Title</label>
                    <p className="text-sm">{safeData.title}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Description</label>
                    <p className="text-sm">{safeData.description || 'No description'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      {safeData.isYouTubeVideo ? 'Channel' : 'Author'}
                    </label>
                    <p className="text-sm">{safeData.author || 'Not specified'}</p>
                  </div>
                  {safeData.isYouTubeVideo && safeData.videoId && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Video ID</label>
                      <p className="text-sm font-mono">{safeData.videoId}</p>
                    </div>
                  )}
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Keywords</label>
                    {safeData.keywords.length > 0 ? (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {safeData.keywords.map((keyword, index) => (
                          <Badge key={`metadata-keyword-${index}`} variant="secondary" className="text-xs">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">None</p>
                    )}
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Language</label>
                    <p className="text-sm">{safeData.language || 'Not detected'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Canonical URL</label>
                    <p className="text-sm break-all">{safeData.canonicalUrl || safeData.url}</p>
                  </div>
                  {safeData.isYouTubeVideo && safeData.transcript && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Transcript Status</label>
                      <Badge variant="outline" className="text-green-600">
                        Available
                      </Badge>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Links */}
          {safeData.links.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Extracted Links ({safeData.links.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <div className="space-y-2">
                    {safeData.links.slice(0, 20).map((link, index) => (
                      <div key={`link-${index}`} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{link.text || 'Untitled Link'}</p>
                          <p className="text-xs text-muted-foreground truncate">{link.href}</p>
                        </div>
                        <Button variant="ghost" size="icon" asChild>
                          <a href={link.href} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </Button>
                      </div>
                    ))}
                    {safeData.links.length > 20 && (
                      <p className="text-sm text-muted-foreground text-center py-2">
                        ... and {safeData.links.length - 20} more links
                      </p>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analysis" className="space-y-4">
          <ContentAnalysis data={safeData} />
        </TabsContent>

        {safeData.isYouTubeVideo && (
          <TabsContent value="youtube" className="space-y-4">
            <YouTubeTranscript data={{
              ...safeData,
              transcript: safeData.transcript || undefined,
              transcriptError: safeData.transcriptError || undefined,
              videoId: safeData.videoId || undefined,
              duration: safeData.duration || undefined,
              viewCount: safeData.viewCount || undefined,
              publishDate: safeData.publishDate || undefined
            }} showVideoEmbed />
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}