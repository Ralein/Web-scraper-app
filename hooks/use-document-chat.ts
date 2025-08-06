'use client'

import { useState } from 'react'

export function useDocumentChat(collectionId?: string) {
  const [isLoading, setIsLoading] = useState(false)

  const sendMessage = async (message: string, contextCollectionId?: string): Promise<string> => {
    setIsLoading(true)
    
    try {
      // Simulate AI processing delay
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000))
      
      // Mock AI responses based on message content
      const responses = [
        "Based on the documents in your collection, I can see that this topic is covered in detail in the 'Design System Guidelines' document. The key points include...",
        "I found several relevant passages across your uploaded documents. Here's a summary of the main insights...",
        "This is an interesting question! From analyzing your documents, I notice a pattern that suggests...",
        "Let me search through your collection for relevant information... I found some useful content in your recent uploads that addresses this topic.",
        "Great question! The documents you've shared contain valuable information about this. Here's what I found...",
      ]
      
      const randomResponse = responses[Math.floor(Math.random() * responses.length)]
      
      return randomResponse
    } catch (error) {
      console.error('Error in AI chat:', error)
      throw new Error('Failed to get AI response')
    } finally {
      setIsLoading(false)
    }
  }

  return {
    sendMessage,
    isLoading,
  }
}
