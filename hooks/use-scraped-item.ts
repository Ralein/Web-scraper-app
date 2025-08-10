'use client'

import { useState, useEffect } from 'react'
import { ScrapedData } from '@/lib/types'

export function useScrapedItem(id: string) {
  const [item, setItem] = useState<ScrapedData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadItem = () => {
      try {
        const saved = localStorage.getItem('WebScraper-scraped-content')
        if (saved) {
          const items: ScrapedData[] = JSON.parse(saved)
          const foundItem = items.find(item => item.id === id)
          setItem(foundItem || null)
        }
      } catch (error) {
        console.error('Failed to load scraped item:', error)
      } finally {
        setIsLoading(false)
      }
    }

    if (id) {
      loadItem()
    }
  }, [id])

  const toggleFavorite = () => {
    if (!item) return

    const updated = { ...item, isFavorite: !item.isFavorite }
    setItem(updated)

    // Update in localStorage
    try {
      const saved = localStorage.getItem('WebScraper-scraped-content')
      if (saved) {
        const items: ScrapedData[] = JSON.parse(saved)
        const updatedItems = items.map(i => i.id === id ? updated : i)
        localStorage.setItem('WebScraper-scraped-content', JSON.stringify(updatedItems))
      }
    } catch (error) {
      console.error('Failed to update favorite status:', error)
    }
  }

  const deleteItem = () => {
    if (!item) return

    try {
      const saved = localStorage.getItem('WebScraper-scraped-content')
      if (saved) {
        const items: ScrapedData[] = JSON.parse(saved)
        const filtered = items.filter(i => i.id !== id)
        localStorage.setItem('WebScraper-scraped-content', JSON.stringify(filtered))
      }
    } catch (error) {
      console.error('Failed to delete item:', error)
    }
  }

  const exportItem = () => {
    if (!item) return

    const content = JSON.stringify(item, null, 2)
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${item.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return {
    item,
    isLoading,
    toggleFavorite,
    deleteItem,
    exportItem,
  }
}
