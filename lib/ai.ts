'use server'

import Groq from 'groq-sdk'
import { ScrapedData } from './types'

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
})

class AIService {
  private static instance: AIService

  private constructor() {}

  static getInstance(): AIService {
    if (!AIService.instance) {
      AIService.instance = new AIService()
    }
    return AIService.instance
  }

  private async getGroqChatCompletion(messages: any[], max_tokens = 1024) {
    return groq.chat.completions.create({
      messages,
      model: 'llama3-8b-8192',
      temperature: 0.7,
      max_tokens,
      top_p: 1,
      stream: false,
    })
  }

  async chatWithDocuments(
    message: string,
    documents: ScrapedData[],
    collectionId?: string
  ): Promise<string> {
    const context = documents
      .map(
        (doc, index) =>
          `Document ${index + 1} (URL: ${doc.url}):\n${doc.textContent.substring(
            0,
            2000
          )}`
      )
      .join('\n\n---\n\n')

    const prompt = `You are WebScraper, an intelligent AI assistant for web content analysis.
A user has a collection of scraped web pages and is asking a question about them.
Here is the user's question: "${message}"
And here is the relevant content from their collection:
${context}

Based on the provided documents, please answer the user's question concisely and helpfully.
If the documents don't contain the answer, say so.
`

    try {
      const chatCompletion = await this.getGroqChatCompletion([
        { role: 'system', content: prompt },
        { role: 'user', content: message },
      ])
      return (
        chatCompletion.choices[0]?.message?.content ||
        "I couldn't generate a response."
      )
    } catch (error) {
      console.error('Error in chatWithDocuments:', error)
      return 'An error occurred while processing your request.'
    }
  }

  async generateSummary(content: string): Promise<string> {
    const prompt = `Please provide a concise, insightful summary of the following web content. Focus on the key topics, main arguments, and any actionable takeaways. The summary should be easy to read and no more than 3-4 sentences long.\n\nContent:\n"${content.substring(0, 8000)}"`

    try {
      const chatCompletion = await this.getGroqChatCompletion(
        [{ role: 'user', content: prompt }],
        250
      )
      return (
        chatCompletion.choices[0]?.message?.content ||
        'Summary not available.'
      )
    } catch (error) {
      console.error('Error in generateSummary:', error)
      return 'Could not generate summary.'
    }
  }

  async classifyMood(
    content: string
  ): Promise<'focused' | 'creative' | 'calm' | 'inspired' | 'motivated'> {
    const prompt = `Analyze the following text and classify its overall mood. Choose one of the following moods: focused, creative, calm, inspired, or motivated. Return only the single word for the mood.\n\nContent: "${content.substring(0, 4000)}"`

    try {
      const chatCompletion = await this.getGroqChatCompletion(
        [{ role: 'user', content: prompt }],
        10
      )
      const mood = chatCompletion.choices[0]?.message?.content?.toLowerCase().trim()
      const validMoods: ('focused' | 'creative' | 'calm' | 'inspired' | 'motivated')[] = [
        'focused', 'creative', 'calm', 'inspired', 'motivated'
      ]
      if (validMoods.includes(mood as any)) {
        return mood as any
      }
      return 'focused' // Default mood
    } catch (error) {
      console.error('Error in classifyMood:', error)
      return 'focused' // Default mood on error
    }
  }
}

const aiService = AIService.getInstance()

export const chatWithDocuments = aiService.chatWithDocuments.bind(aiService)
export const generateSummary = aiService.generateSummary.bind(aiService)
export const classifyMood = aiService.classifyMood.bind(aiService)
