'use client'

import { useState, useEffect } from 'react'
import type { Collection } from '@/lib/types'

export function useDiscoverFeed() {
  const [trendingCollections, setTrendingCollections] = useState<Collection[]>([])
  const [recentCollections, setRecentCollections] = useState<Collection[]>([])
  const [likedCollections, setLikedCollections] = useState<Collection[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadFeed = async () => {
      setIsLoading(true)
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800))
      
      // Mock trending collections
      const trending: Collection[] = [
        {
          id: 't1',
          title: 'Web3 Design Patterns',
          description: 'Modern design patterns for decentralized applications',
          tags: ['web3', 'design', 'blockchain'],
          author: { name: 'Alex Chen', avatar: '/placeholder.svg?height=40&width=40' },
          createdAt: new Date('2024-01-20'),
          updatedAt: new Date('2024-01-25'),
          visibility: 'public',
          views: 1250,
          likes: 89,
          documentCount: 24
        },
        {
          id: 't2',
          title: 'AI Ethics Framework',
          description: 'Comprehensive framework for ethical AI development',
          tags: ['ai', 'ethics', 'framework'],
          author: { name: 'Sarah Johnson', avatar: '/placeholder.svg?height=40&width=40' },
          createdAt: new Date('2024-01-18'),
          updatedAt: new Date('2024-01-24'),
          visibility: 'public',
          views: 980,
          likes: 67,
          documentCount: 18
        },
        {
          id: 't3',
          title: 'Remote Work Best Practices',
          description: 'Proven strategies for effective remote collaboration',
          tags: ['remote-work', 'productivity', 'collaboration'],
          author: { name: 'Mike Rodriguez', avatar: '/placeholder.svg?height=40&width=40' },
          createdAt: new Date('2024-01-16'),
          updatedAt: new Date('2024-01-23'),
          visibility: 'public',
          views: 756,
          likes: 45,
          documentCount: 21
        }
      ]
      
      // Mock recent collections
      const recent: Collection[] = [
        {
          id: 'r1',
          title: 'Sustainable Tech Solutions',
          description: 'Green technology innovations for a better future',
          tags: ['sustainability', 'technology', 'environment'],
          author: { name: 'Emma Green', avatar: '/placeholder.svg?height=40&width=40' },
          createdAt: new Date('2024-01-25'),
          updatedAt: new Date('2024-01-25'),
          visibility: 'public',
          views: 234,
          likes: 12,
          documentCount: 9
        },
        {
          id: 'r2',
          title: 'Quantum Computing Basics',
          description: 'Introduction to quantum computing concepts',
          tags: ['quantum', 'computing', 'science'],
          author: { name: 'Dr. Lisa Wang', avatar: '/placeholder.svg?height=40&width=40' },
          createdAt: new Date('2024-01-24'),
          updatedAt: new Date('2024-01-24'),
          visibility: 'public',
          views: 189,
          likes: 8,
          documentCount: 14
        }
      ]
      
      // Mock liked collections
      const liked: Collection[] = [
        {
          id: 'l1',
          title: 'UX Research Methods',
          description: 'Comprehensive guide to user experience research',
          tags: ['ux', 'research', 'methods'],
          author: { name: 'David Kim', avatar: '/placeholder.svg?height=40&width=40' },
          createdAt: new Date('2024-01-12'),
          updatedAt: new Date('2024-01-20'),
          visibility: 'public',
          views: 567,
          likes: 34,
          documentCount: 16
        }
      ]
      
      setTrendingCollections(trending)
      setRecentCollections(recent)
      setLikedCollections(liked)
      setIsLoading(false)
    }

    loadFeed()
  }, [])

  return {
    trendingCollections,
    recentCollections,
    likedCollections,
    isLoading,
  }
}
