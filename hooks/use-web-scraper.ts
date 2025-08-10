'use client'

import { useState } from 'react'
import { ScrapedData } from '@/lib/types'
import { webScraperService } from '@/lib/web-scraper'

export function useWebScraper() {
  const [isLoading, setIsLoading] = useState(false)
  const [scrapedData, setScrapedData] = useState<ScrapedData | null>(null)
  const [error, setError] = useState<string | null>(null)

  const scrapeUrl = async (url: string) => {
    setIsLoading(true)
    setError(null)
    setScrapedData(null)

    try {
      const data = await webScraperService.scrapeUrl(url)
      setScrapedData(data)
      
      // Save to localStorage
      const existingData = JSON.parse(localStorage.getItem('WebScraper-scraped-content') || '[]')
      existingData.unshift(data)
      localStorage.setItem('WebScraper-scraped-content', JSON.stringify(existingData.slice(0, 100))) // Keep only last 100
      
    } catch (err) {
      let errorMessage = 'Failed to scrape website'
      
      if (err instanceof Error) {
        errorMessage = err.message
      }
      
      // Provide helpful suggestions based on error type
      if (errorMessage.includes('403') || errorMessage.includes('Forbidden')) {
        errorMessage = 'Access denied. This website blocks automated scraping. Try a different URL or access the site directly.'
      } else if (errorMessage.includes('404')) {
        errorMessage = 'Page not found. Please check the URL and try again.'
      } else if (errorMessage.includes('timeout') || errorMessage.includes('network')) {
        errorMessage = 'Network timeout. The website may be slow or unreachable. Please try again.'
      } else if (errorMessage.includes('CORS')) {
        errorMessage = 'Cross-origin request blocked. This website has strict security policies.'
      }
      
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const clearError = () => setError(null)
  const clearData = () => setScrapedData(null)

  return {
    scrapeUrl,
    isLoading,
    scrapedData,
    error,
    clearError,
    clearData,
  }
}
