// Mock AI integration - replace with actual OpenAI or Ollama integration
export class AIService {
  private static instance: AIService
  
  private constructor() {}
  
  static getInstance(): AIService {
    if (!AIService.instance) {
      AIService.instance = new AIService()
    }
    return AIService.instance
  }
  
  async chatWithDocuments(
    message: string, 
    documents: string[], 
    collectionId?: string
  ): Promise<string> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000))
    
    // Mock responses based on message content
    const lowerMessage = message.toLowerCase()
    
    if (lowerMessage.includes('summary') || lowerMessage.includes('summarize')) {
      return "Here's a summary of your documents: The collection contains valuable insights about design systems, user research findings, and meeting notes. Key themes include user-centered design principles, accessibility guidelines, and collaborative workflows."
    }
    
    if (lowerMessage.includes('question') || lowerMessage.includes('what')) {
      return "Based on the documents in your collection, I can provide insights on design patterns, user research methodologies, and best practices for team collaboration. What specific aspect would you like to explore further?"
    }
    
    if (lowerMessage.includes('mood') || lowerMessage.includes('feeling')) {
      return "The content in your collection suggests a focus on creativity and productivity. I'd recommend organizing your work in a calm, focused environment to maximize the value of these resources."
    }
    
    return "I've analyzed your documents and found relevant information. The content covers various aspects of your topic with detailed explanations and practical examples. Would you like me to elaborate on any specific section?"
  }
  
  async generateSummary(content: string): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 800))
    
    return "This document discusses key concepts and provides actionable insights. The main points include strategic approaches, implementation guidelines, and best practices for achieving optimal results."
  }
  
  async classifyMood(content: string): Promise<'focused' | 'creative' | 'calm' | 'inspired' | 'motivated'> {
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const moods: ('focused' | 'creative' | 'calm' | 'inspired' | 'motivated')[] = [
      'focused', 'creative', 'calm', 'inspired', 'motivated'
    ]
    
    return moods[Math.floor(Math.random() * moods.length)]
  }
}

export const aiService = AIService.getInstance()
