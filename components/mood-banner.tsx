'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Sparkles, RefreshCw } from 'lucide-react'

const moodQuotes = [
  {
    mood: 'focused',
    quote: 'Deep work is like a superpower in our increasingly competitive twenty-first century economy.',
    author: 'Cal Newport',
    color: 'from-blue-500 to-cyan-500'
  },
  {
    mood: 'inspired',
    quote: 'The way to get started is to quit talking and begin doing.',
    author: 'Walt Disney',
    color: 'from-purple-500 to-pink-500'
  },
  {
    mood: 'calm',
    quote: 'Peace comes from within. Do not seek it without.',
    author: 'Buddha',
    color: 'from-green-500 to-teal-500'
  },
  {
    mood: 'creative',
    quote: 'Creativity is intelligence having fun.',
    author: 'Albert Einstein',
    color: 'from-orange-500 to-red-500'
  },
  {
    mood: 'motivated',
    quote: 'The future belongs to those who believe in the beauty of their dreams.',
    author: 'Eleanor Roosevelt',
    color: 'from-indigo-500 to-purple-500'
  }
]

export function MoodBanner() {
  const [currentQuote, setCurrentQuote] = useState(moodQuotes[0])
  const [isAnimating, setIsAnimating] = useState(false)

  const getRandomQuote = () => {
    const availableQuotes = moodQuotes.filter(q => q.mood !== currentQuote.mood)
    const randomIndex = Math.floor(Math.random() * availableQuotes.length)
    return availableQuotes[randomIndex]
  }

  const handleRefresh = () => {
    setIsAnimating(true)
    setTimeout(() => {
      setCurrentQuote(getRandomQuote())
      setIsAnimating(false)
    }, 300)
  }

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentQuote(getRandomQuote())
    }, 30000) // Change quote every 30 seconds

    return () => clearInterval(interval)
  }, [currentQuote])

  return (
    <Card className="relative overflow-hidden">
      <div className={`absolute inset-0 bg-gradient-to-r ${currentQuote.color} opacity-10`} />
      <CardContent className="relative p-6">
        <div className={`transition-all duration-300 ${isAnimating ? 'opacity-0 transform scale-95' : 'opacity-100 transform scale-100'}`}>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-3">
                <Sparkles className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium text-primary capitalize">
                  {currentQuote.mood} mood
                </span>
              </div>
              <blockquote className="text-lg font-medium text-foreground mb-2">
                "{currentQuote.quote}"
              </blockquote>
              <cite className="text-sm text-muted-foreground">
                — {currentQuote.author}
              </cite>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRefresh}
              className="ml-4"
            >
              <RefreshCw className={`h-4 w-4 ${isAnimating ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
