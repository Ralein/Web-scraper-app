'use client'

import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Heart, Share, Download, Trash2, ExternalLink, Clock, FileText, Image } from 'lucide-react'
import { ScrapedData } from '@/lib/types'

interface ScrapedContentCardProps {
  item: ScrapedData
  onDelete: () => void
}

export function ScrapedContentCard({ item, onDelete }: ScrapedContentCardProps) {
  const handleDownload = () => {
    const content = JSON.stringify(item, null, 2)
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${item.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const readingTime = Math.ceil(item.wordCount / 200)

  return (
    <Card className="group hover:shadow-lg transition-all duration-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-2">
              <Badge variant="outline" className="text-xs">
                {new URL(item.url).hostname}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {new Date(item.scrapedAt).toLocaleDateString()}
              </span>
            </div>
            <Link href={`/scrape/${item.id}`}>
              <CardTitle className="hover:text-primary transition-colors cursor-pointer line-clamp-2">
                {item.title}
              </CardTitle>
            </Link>
            <CardDescription className="mt-1 line-clamp-2">
              {item.description || 'No description available'}
            </CardDescription>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Open Original
                </a>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDownload}>
                <Download className="mr-2 h-4 w-4" />
                Download
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Share className="mr-2 h-4 w-4" />
                Share
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Heart className="mr-2 h-4 w-4" />
                {item.isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDelete} className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="flex flex-wrap gap-1 mb-3">
          {item.keywords.slice(0, 3).map((keyword, index) => (
            <Badge key={index} variant="secondary" className="text-xs">
              {keyword}
            </Badge>
          ))}
          {item.keywords.length > 3 && (
            <Badge variant="secondary" className="text-xs">
              +{item.keywords.length - 3} more
            </Badge>
          )}
        </div>
        
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <FileText className="h-3 w-3" />
              <span>{item.wordCount} words</span>
            </div>
            <div className="flex items-center space-x-1">
              <Image className="h-3 w-3" />
              <span>{item.images.length}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock className="h-3 w-3" />
              <span>{readingTime} min</span>
            </div>
          </div>
          
          {item.isFavorite && (
            <Heart className="h-4 w-4 text-red-500 fill-current" />
          )}
        </div>
      </CardContent>
    </Card>
  )
}
