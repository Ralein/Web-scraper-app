'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { BarChart, TrendingUp, Eye, Clock } from 'lucide-react'
import { ScrapedData } from '@/lib/types'

interface ContentAnalysisProps {
  data: ScrapedData
}

export function ContentAnalysis({ data }: ContentAnalysisProps) {
  // Calculate reading time (average 200 words per minute)
  const readingTime = Math.ceil(data.wordCount / 200)
  
  // Calculate content density
  const contentDensity = data.textContent.length / (data.textContent.length + data.images.length * 100)
  
  // Analyze heading structure
  const headingLevels = data.headings.reduce((acc, heading) => {
    acc[heading.level] = (acc[heading.level] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  // SEO Analysis
  const seoScore = calculateSEOScore(data)

  return (
    <div className="space-y-6">
      {/* Reading Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{readingTime}</p>
                <p className="text-xs text-muted-foreground">min read</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <BarChart className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{data.wordCount}</p>
                <p className="text-xs text-muted-foreground">words</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Eye className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{Math.round(contentDensity * 100)}%</p>
                <p className="text-xs text-muted-foreground">text density</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{seoScore}</p>
                <p className="text-xs text-muted-foreground">SEO score</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Content Structure */}
      <Card>
        <CardHeader>
          <CardTitle>Content Structure</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-medium mb-2">Heading Distribution</h4>
            <div className="space-y-2">
              {Object.entries(headingLevels).map(([level, count]) => (
                <div key={level} className="flex items-center justify-between">
                  <span className="text-sm">{level}</span>
                  <div className="flex items-center space-x-2">
                    <Progress value={(count / data.headings.length) * 100} className="w-24" />
                    <span className="text-sm font-medium">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-2">Content Breakdown</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Paragraphs</span>
                  <span className="font-medium">{data.textContent.split('\n\n').length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Sentences</span>
                  <span className="font-medium">{data.textContent.split(/[.!?]+/).length - 1}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Characters</span>
                  <span className="font-medium">{data.textContent.length}</span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Images</span>
                  <span className="font-medium">{data.images.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Links</span>
                  <span className="font-medium">{data.links.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Keywords</span>
                  <span className="font-medium">{data.keywords.length}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* SEO Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>SEO Analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span>Overall SEO Score</span>
            <div className="flex items-center space-x-2">
              <Progress value={seoScore} className="w-24" />
              <Badge variant={seoScore > 80 ? 'default' : seoScore > 60 ? 'secondary' : 'destructive'}>
                {seoScore}/100
              </Badge>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm">Title Length</span>
              <Badge variant={data.title.length > 30 && data.title.length < 60 ? 'default' : 'secondary'}>
                {data.title.length} chars
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Meta Description</span>
              <Badge variant={data.description ? 'default' : 'destructive'}>
                {data.description ? 'Present' : 'Missing'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Images with Alt Text</span>
              <Badge variant={data.images.filter(img => img.alt).length > data.images.length * 0.8 ? 'default' : 'secondary'}>
                {data.images.filter(img => img.alt).length}/{data.images.length}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Heading Structure</span>
              <Badge variant={data.headings.length > 0 ? 'default' : 'destructive'}>
                {data.headings.length > 0 ? 'Good' : 'Poor'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Top Keywords */}
      <Card>
        <CardHeader>
          <CardTitle>Top Keywords</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {data.keywords.slice(0, 20).map((keyword, index) => (
              <Badge key={index} variant="outline">
                {keyword}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function calculateSEOScore(data: ScrapedData): number {
  let score = 0
  
  // Title (20 points)
  if (data.title.length > 30 && data.title.length < 60) score += 20
  else if (data.title.length > 0) score += 10
  
  // Description (20 points)
  if (data.description && data.description.length > 120 && data.description.length < 160) score += 20
  else if (data.description) score += 10
  
  // Headings (20 points)
  if (data.headings.length > 0) score += 20
  
  // Images with alt text (20 points)
  const imagesWithAlt = data.images.filter(img => img.alt).length
  if (data.images.length > 0) {
    score += Math.round((imagesWithAlt / data.images.length) * 20)
  }
  
  // Content length (20 points)
  if (data.wordCount > 300) score += 20
  else if (data.wordCount > 100) score += 10
  
  return Math.min(score, 100)
}
