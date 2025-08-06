'use client'

import { useState, useEffect } from 'react'
import { useCollectionContext } from '@/components/providers/collection-provider'
import type { Collection, Document } from '@/lib/types'

export function useCollection(collectionId: string) {
  const { getCollection } = useCollectionContext()
  const [collection, setCollection] = useState<Collection | null>(null)
  const [documents, setDocuments] = useState<Document[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadCollection = async () => {
      setIsLoading(true)
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const foundCollection = getCollection(collectionId)
      setCollection(foundCollection || null)
      
      // Mock documents for the collection
      if (foundCollection) {
        const mockDocuments: Document[] = [
          {
            id: '1',
            name: 'Design System Guidelines.pdf',
            type: 'pdf',
            size: '2.4 MB',
            content: 'This document outlines the comprehensive design system guidelines for our product...',
            uploadedAt: new Date('2024-01-15'),
            collectionId: collectionId
          },
          {
            id: '2',
            name: 'User Research Findings.docx',
            type: 'docx',
            size: '1.8 MB',
            content: 'Our recent user research study revealed several key insights about user behavior...',
            uploadedAt: new Date('2024-01-18'),
            collectionId: collectionId
          },
          {
            id: '3',
            name: 'Meeting Notes.txt',
            type: 'txt',
            size: '45 KB',
            content: 'Meeting notes from the design review session on January 20th, 2024...',
            uploadedAt: new Date('2024-01-20'),
            collectionId: collectionId
          }
        ]
        setDocuments(mockDocuments)
      }
      
      setIsLoading(false)
    }

    if (collectionId) {
      loadCollection()
    }
  }, [collectionId, getCollection])

  return {
    collection,
    documents,
    isLoading,
  }
}
