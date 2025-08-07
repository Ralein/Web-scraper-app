'use client'

import { useState, useCallback } from 'react'
import { ScrapedData } from '@/lib/types'
import { chatWithDocuments } from '@/lib/ai'

/**
 * A hook to manage interactions with the document chat AI service.
 * It handles loading states, errors, and provides a function to send messages.
 */
export function useDocumentChat() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const sendMessage = useCallback(
    async (message: string, documents: ScrapedData[], collectionId?: string): Promise<string> => {
      // Guard against calling the AI with no documents.
      if (!documents || documents.length === 0) {
        return "I don't have any documents to analyze. Please add some content from the dashboard first."
      }
      
      setIsLoading(true)
      setError(null)

      try {
        // Call the server-side AI function
        const aiResponse = await chatWithDocuments(
          message,
          documents,
          collectionId
        )
        return aiResponse
      } catch (e) {
        const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.'
        console.error('Error in useDocumentChat sendMessage:', e)
        setError(errorMessage)
        // Return a user-friendly error message
        return 'Sorry, an error occurred while processing your request. Please try again.'
      } finally {
        setIsLoading(false)
      }
    },
    []
  )

  return { isLoading, error, sendMessage }
}
