'use client'

import { useState, useEffect } from 'react'
import { ScrapedData } from '@/lib/types'

export function useScrapedContent() {
  const [scrapedItems, setScrapedItems] = useState<ScrapedData[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadScrapedContent = () => {
      try {
        const saved = localStorage.getItem('WebScraper-scraped-content')
        if (saved) {
          setScrapedItems(JSON.parse(saved))
        }
      } catch (error) {
        console.error('Failed to load scraped content:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadScrapedContent()
  }, [])

  const deleteItem = (id: string) => {
    const updated = scrapedItems.filter(item => item.id !== id)
    setScrapedItems(updated)
    localStorage.setItem('WebScraper-scraped-content', JSON.stringify(updated))
  }

  const toggleFavorite = (id: string) => {
    const updated = scrapedItems.map(item =>
      item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
    )
    setScrapedItems(updated)
    localStorage.setItem('WebScraper-scraped-content', JSON.stringify(updated))
  }

  const exportItems = () => {
    const content = JSON.stringify(scrapedItems, null, 2)
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `WebScraper-scraped-content-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return {
    scrapedItems,
    isLoading,
    deleteItem,
    toggleFavorite,
    exportItems,
  }
}
