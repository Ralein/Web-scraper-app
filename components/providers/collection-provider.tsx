'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import type { Collection } from '@/lib/types'

interface CollectionContextType {
  collections: Collection[]
  addCollection: (collection: Omit<Collection, 'id'>) => void
  updateCollection: (id: string, updates: Partial<Collection>) => void
  deleteCollection: (id: string) => void
  getCollection: (id: string) => Collection | undefined
}

const CollectionContext = createContext<CollectionContextType | undefined>(undefined)

export function CollectionProvider({ children }: { children: React.ReactNode }) {
  const [collections, setCollections] = useState<Collection[]>([])

  // Load collections from localStorage on mount
  useEffect(() => {
    const savedCollections = localStorage.getItem('flipd-collections')
    if (savedCollections) {
      setCollections(JSON.parse(savedCollections))
    } else {
      // Initialize with mock data
      const mockCollections: Collection[] = [
        {
          id: '1',
          title: 'Design Resources',
          description: 'Collection of design inspiration and resources',
          tags: ['design', 'ui', 'inspiration'],
          author: { name: 'John Doe', avatar: '/placeholder.svg?height=40&width=40' },
          createdAt: new Date('2024-01-15'),
          updatedAt: new Date('2024-01-20'),
          visibility: 'public',
          views: 245,
          likes: 18,
          documentCount: 12
        },
        {
          id: '2',
          title: 'AI Research Papers',
          description: 'Latest research papers on artificial intelligence',
          tags: ['ai', 'research', 'machine-learning'],
          author: { name: 'Jane Smith', avatar: '/placeholder.svg?height=40&width=40' },
          createdAt: new Date('2024-01-10'),
          updatedAt: new Date('2024-01-25'),
          visibility: 'private',
          views: 89,
          likes: 7,
          documentCount: 8
        },
        {
          id: '3',
          title: 'Productivity Tips',
          description: 'Tips and tricks for better productivity',
          tags: ['productivity', 'tips', 'workflow'],
          author: { name: 'Bob Wilson', avatar: '/placeholder.svg?height=40&width=40' },
          createdAt: new Date('2024-01-05'),
          updatedAt: new Date('2024-01-22'),
          visibility: 'public',
          views: 156,
          likes: 23,
          documentCount: 15
        }
      ]
      setCollections(mockCollections)
      localStorage.setItem('flipd-collections', JSON.stringify(mockCollections))
    }
  }, [])

  // Save collections to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('flipd-collections', JSON.stringify(collections))
  }, [collections])

  const addCollection = (collectionData: Omit<Collection, 'id'>) => {
    const newCollection: Collection = {
      ...collectionData,
      id: Date.now().toString(),
    }
    setCollections(prev => [...prev, newCollection])
  }

  const updateCollection = (id: string, updates: Partial<Collection>) => {
    setCollections(prev =>
      prev.map(collection =>
        collection.id === id
          ? { ...collection, ...updates, updatedAt: new Date() }
          : collection
      )
    )
  }

  const deleteCollection = (id: string) => {
    setCollections(prev => prev.filter(collection => collection.id !== id))
  }

  const getCollection = (id: string) => {
    return collections.find(collection => collection.id === id)
  }

  return (
    <CollectionContext.Provider
      value={{
        collections,
        addCollection,
        updateCollection,
        deleteCollection,
        getCollection,
      }}
    >
      {children}
    </CollectionContext.Provider>
  )
}

export function useCollectionContext() {
  const context = useContext(CollectionContext)
  if (context === undefined) {
    throw new Error('useCollectionContext must be used within a CollectionProvider')
  }
  return context
}
