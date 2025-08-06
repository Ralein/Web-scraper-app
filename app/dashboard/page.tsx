'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layouts/dashboard-layout'
import { ScrapedContentCard } from '@/components/scraped-content-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus, Search, Filter, Download } from 'lucide-react'
import { useScrapedContent } from '@/hooks/use-scraped-content'
import Link from 'next/link'

export default function DashboardPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const { scrapedItems, isLoading, deleteItem, exportItems } = useScrapedContent()

  const filteredItems = scrapedItems.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const recentItems = filteredItems.slice(0, 10)
  const favoriteItems = filteredItems.filter(item => item.isFavorite)

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">Manage your scraped content and collections</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={exportItems} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export All
            </Button>
            <Link href="/">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Scrape
              </Button>
            </Link>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search scraped content..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
        </div>

        <Tabs defaultValue="recent" className="w-full">
          <TabsList>
            <TabsTrigger value="recent">Recent ({recentItems.length})</TabsTrigger>
            <TabsTrigger value="favorites">Favorites ({favoriteItems.length})</TabsTrigger>
            <TabsTrigger value="all">All ({filteredItems.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="recent" className="space-y-4">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-64 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : recentItems.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recentItems.map((item) => (
                  <ScrapedContentCard 
                    key={item.id} 
                    item={item} 
                    onDelete={() => deleteItem(item.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No recent scrapes found</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="favorites" className="space-y-4">
            {favoriteItems.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {favoriteItems.map((item) => (
                  <ScrapedContentCard 
                    key={item.id} 
                    item={item} 
                    onDelete={() => deleteItem(item.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No favorite items yet</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="all" className="space-y-4">
            {filteredItems.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredItems.map((item) => (
                  <ScrapedContentCard 
                    key={item.id} 
                    item={item} 
                    onDelete={() => deleteItem(item.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No scraped content found</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
