'use client'

import { useParams } from 'next/navigation'
import { DashboardLayout } from '@/components/layouts/dashboard-layout'
import { ScrapedContent } from '@/components/scraped-content'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Download, Share, Heart, Trash2 } from 'lucide-react'
import { useScrapedItem } from '@/hooks/use-scraped-item'
import Link from 'next/link'

export default function ScrapePage() {
  const params = useParams()
  const itemId = params.id as string
  const { item, isLoading, toggleFavorite, deleteItem, exportItem } = useScrapedItem(itemId)

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3" />
          <div className="h-4 bg-muted rounded w-1/2" />
          <div className="h-64 bg-muted rounded" />
        </div>
      </DashboardLayout>
    )
  }

  if (!item) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-2">Content not found</h2>
          <p className="text-muted-foreground mb-4">The scraped content you're looking for doesn't exist.</p>
          <Link href="/dashboard">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">{item.title}</h1>
              <div className="flex items-center space-x-2 mt-1">
                <Badge variant="outline">{new URL(item.url).hostname}</Badge>
                <span className="text-sm text-muted-foreground">
                  Scraped {new Date(item.scrapedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleFavorite}
              className={item.isFavorite ? 'text-red-500' : ''}
            >
              <Heart className={`h-4 w-4 ${item.isFavorite ? 'fill-current' : ''}`} />
            </Button>
            <Button variant="ghost" size="icon">
              <Share className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={exportItem}>
              <Download className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={deleteItem}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <ScrapedContent data={item} showFullContent />
      </div>
    </DashboardLayout>
  )
}
