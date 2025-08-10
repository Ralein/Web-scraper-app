'use client'

import { useState, useEffect } from 'react'
import { Collection } from '@/lib/types'

export function useCollections() {
  const [collections, setCollections] = useState<Collection[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadCollections = () => {
      try {
        const saved = localStorage.getItem('WebScraper-collections')
        if (saved) {
          setCollections(JSON.parse(saved))
        }
      } catch (error) {
        console.error('Failed to load collections:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadCollections()
  }, [])

  const addCollection = (collection: Omit<Collection, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newCollection: Collection = {
      ...collection,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    
    const updated = [newCollection, ...collections]
    setCollections(updated)
    localStorage.setItem('WebScraper-collections', JSON.stringify(updated))
  }

  const deleteCollection = (id: string) => {
    const updated = collections.filter(c => c.id !== id)
    setCollections(updated)
    localStorage.setItem('WebScraper-collections', JSON.stringify(updated))
  }

  return {
    collections,
    isLoading,
    addCollection,
    deleteCollection,
  }
}
