'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Globe, ImageIcon, FileText, Code, Download, Copy, ExternalLink, Heart, Share } from 'lucide-react'
import { ScrapedData } from '@/lib/types'
import { ImageGallery } from '@/components/image-gallery'
import { ContentAnalysis } from '@/components/content-analysis'

interface ScrapedContentProps {
  data: ScrapedData
  showFullContent?: boolean
}

export function ScrapedContent({ data, showFullContent = false }: ScrapedContentProps) {
  const [activeTab, setActiveTab] = useState('overview')

  const handleCopyText = () => {
    navigator.clipboard.writeText(data.textContent)
  }

  const handleDownload = () => {
    const content = JSON.stringify(data, null, 2)
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${data.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <a 
                  href={data.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline flex items-center"
                >
                  {new URL(data.url).hostname}
                  <ExternalLink className="h-3 w-3 ml-1" />
                </a>
              </div>
              <CardTitle className="text-2xl mb-2">{data.title}</CardTitle>
              {data.description && (
                <p className="text-muted-foreground">{data.description}</p>
              )}
              <div className="flex flex-wrap gap-2 mt-3">
                {data.keywords.slice(0, 5).map((keyword, index) => (
                  <Badge key={index} variant="secondary">{keyword}</Badge>
                ))}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="icon">
                <Heart className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon">
                <Share className="h-4 w-4" />
              </Button>
              <Button variant="outline" onClick={handleDownload}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="content">
            <FileText className="h-4 w-4 mr-2" />
            Content
          </TabsTrigger>
          <TabsTrigger value="images">
            <ImageIcon className="h-4 w-4 mr-2" />
            Images ({data.images.length})
          </TabsTrigger>
          <TabsTrigger value="metadata">
            <Code className="h-4 w-4 mr-2" />
            Metadata
          </TabsTrigger>
          <TabsTrigger value="analysis">Analysis</TabsTrigger>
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
                  <span className="font-medium">{data.wordCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Characters</span>
                  <span className="font-medium">{data.textContent.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Headings</span>
                  <span className="font-medium">{data.headings.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Links</span>
                  <span className="font-medium">{data.links.length}</span>
                </div>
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
                  <span className="font-medium">{data.images.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">With Alt Text</span>
                  <span className="font-medium">
                    {data.images.filter(img => img.alt).length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Screenshots</span>
                  <span className="font-medium">1</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <Globe className="h-5 w-5 mr-2" />
                  Page Info
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Language</span>
                  <span className="font-medium">{data.language || 'en'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Scraped</span>
                  <span className="font-medium">
                    {new Date(data.scrapedAt).toLocaleDateString()}
                  </span>
                </div>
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
              <CardTitle>Content Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-64">
                <div className="prose prose-sm max-w-none">
                  <p className="text-muted-foreground">
                    {data.textContent.substring(0, 500)}...
                  </p>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Extracted Content</CardTitle>
                <Button variant="outline" onClick={handleCopyText}>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Text
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-4">
                  {/* Headings */}
                  {data.headings.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-2">Headings</h3>
                      <div className="space-y-2">
                        {data.headings.map((heading, index) => (
                          <div key={index} className="border-l-2 border-blue-200 pl-3">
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
                      <div className="whitespace-pre-wrap text-sm">
                        {data.textContent}
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="images" className="space-y-4">
          <ImageGallery images={data.images} />
        </TabsContent>

        <TabsContent value="metadata" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Page Metadata</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Title</label>
                    <p className="text-sm">{data.title}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Description</label>
                    <p className="text-sm">{data.description || 'No description'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Author</label>
                    <p className="text-sm">{data.author || 'Not specified'}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Keywords</label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {data.keywords.map((keyword, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {keyword}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Language</label>
                    <p className="text-sm">{data.language || 'Not detected'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Canonical URL</label>
                    <p className="text-sm break-all">{data.canonicalUrl || data.url}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Links */}
          {data.links.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Extracted Links ({data.links.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <div className="space-y-2">
                    {data.links.slice(0, 20).map((link, index) => (
                      <div key={index} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{link.text}</p>
                          <p className="text-xs text-muted-foreground truncate">{link.href}</p>
                        </div>
                        <Button variant="ghost" size="icon" asChild>
                          <a href={link.href} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analysis" className="space-y-4">
          <ContentAnalysis data={data} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
