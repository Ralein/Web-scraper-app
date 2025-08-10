'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { 
  Send, 
  Bot, 
  User, 
  AlertCircle, 
  RefreshCw, 
  Copy, 
  Check, 
  Plus, 
  MessageSquare, 
  Share, 
  Trash2, 
  Edit3, 
  MoreVertical,
  Menu,
  X,
  Search,
  Download,
  Link2
} from 'lucide-react'
import { useDocumentChat } from '@/hooks/use-document-chat'
import { useScrapedContent } from '@/hooks/use-scraped-content'
import { cn } from '@/lib/utils'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

interface Message {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: Date
  error?: boolean
}

interface ChatSession {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
  updatedAt: Date
  isShared?: boolean
  shareId?: string
}

interface ChatInterfaceProps {
  collectionId?: string
}

export function ChatInterface({ collectionId }: ChatInterfaceProps) {
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([])
  
  // Load chat sessions from localStorage on component mount
  const loadChatSessions = useCallback(() => {
    try {
      const saved = localStorage.getItem('WebScraper-chat-sessions')
      if (saved) {
        const parsedSessions: ChatSession[] = JSON.parse(saved).map((session: any) => ({
          ...session,
          createdAt: new Date(session.createdAt),
          updatedAt: new Date(session.updatedAt),
          messages: session.messages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp)
          }))
        }))
        setChatSessions(parsedSessions)
        
        // Set the first chat as active if no active chat is set
        if (parsedSessions.length > 0 && !activeChatId) {
          setActiveChatId(parsedSessions[0].id)
        }
      } else {
        // Create default chat if none exist
        const defaultChat: ChatSession = {
          id: '1',
          title: 'Welcome Chat',
          messages: [
            {
              id: '1',
              content: "Hello! I'm WebScraper's AI assistant. I can help you analyze your documents, answer questions, and provide insights. What would you like to know?",
              role: 'assistant',
              timestamp: new Date()
            }
          ],
          createdAt: new Date(),
          updatedAt: new Date()
        }
        setChatSessions([defaultChat])
        setActiveChatId('1')
        localStorage.setItem('WebScraper-chat-sessions', JSON.stringify([defaultChat]))
      }
    } catch (error) {
      console.error('Failed to load chat sessions:', error)
      // Fallback to default chat
      const defaultChat: ChatSession = {
        id: '1',
        title: 'Welcome Chat',
        messages: [
          {
            id: '1',
            content: "Hello! I'm WebScraper's AI assistant. I can help you analyze your documents, answer questions, and provide insights. What would you like to know?",
            role: 'assistant',
            timestamp: new Date()
          }
        ],
        createdAt: new Date(),
        updatedAt: new Date()
      }
      setChatSessions([defaultChat])
      setActiveChatId('1')
    }
  }, []) // Remove activeChatId dependency since it causes circular reference

  useEffect(() => {
    loadChatSessions()
  }, [loadChatSessions]) // Now loadChatSessions is a dependency

  // Save chat sessions to localStorage whenever they change
  useEffect(() => {
    if (chatSessions.length > 0) {
      try {
        localStorage.setItem('WebScraper-chat-sessions', JSON.stringify(chatSessions))
      } catch (error) {
        console.error('Failed to save chat sessions:', error)
      }
    }
  }, [chatSessions])
  
  const [activeChatId, setActiveChatId] = useState<string>('')
  const [input, setInput] = useState('')
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [editingChatId, setEditingChatId] = useState<string | null>(null)
  const [editingTitle, setEditingTitle] = useState('')
  const [shareDialogOpen, setShareDialogOpen] = useState(false)
  const [shareUrl, setShareUrl] = useState('')
  
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Use the original hooks
  const { isLoading, error, sendMessage } = useDocumentChat()
  const { scrapedItems } = useScrapedContent()

  const activeChat = chatSessions.find(chat => chat.id === activeChatId)
  const messages = activeChat?.messages || []

  // Filter chats based on search
  const filteredChats = chatSessions.filter(chat => 
    chat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.messages.some(msg => msg.content.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      const scrollHeight = textareaRef.current.scrollHeight
      textareaRef.current.style.height = `${Math.min(scrollHeight, 200)}px`
    }
  }, [input])

  // Focus textarea on mount
  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  // Create new chat
  const createNewChat = () => {
    const newChat: ChatSession = {
      id: Date.now().toString(),
      title: 'New Chat',
      messages: [
        {
          id: Date.now().toString(),
          content: "Hello! I'm WebScraper's AI assistant. I can help you analyze your documents, answer questions, and provide insights. What would you like to know?",
          role: 'assistant',
          timestamp: new Date()
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    const updatedSessions = [newChat, ...chatSessions]
    setChatSessions(updatedSessions)
    setActiveChatId(newChat.id)
    setSidebarOpen(false)
  }

  // Delete chat
  const deleteChat = (chatId: string) => {
    if (chatSessions.length === 1) return // Don't delete the last chat
    
    const updatedSessions = chatSessions.filter(chat => chat.id !== chatId)
    setChatSessions(updatedSessions)
    
    if (activeChatId === chatId) {
      const newActiveId = updatedSessions[0]?.id || ''
      setActiveChatId(newActiveId)
    }
  }

  // Rename chat
  const startRenaming = (chatId: string, currentTitle: string) => {
    setEditingChatId(chatId)
    setEditingTitle(currentTitle)
  }

  const finishRenaming = () => {
    if (editingChatId && editingTitle.trim()) {
      setChatSessions(prev => prev.map(chat => 
        chat.id === editingChatId 
          ? { ...chat, title: editingTitle.trim() }
          : chat
      ))
    }
    setEditingChatId(null)
    setEditingTitle('')
  }

  // Share chat
  const shareChat = (chatId: string) => {
    const chat = chatSessions.find(c => c.id === chatId)
    if (!chat) return

    // Generate a shareable URL (in real app, this would create a backend share link)
    const shareId = `share-${chatId}-${Date.now()}`
    const url = `${window.location.origin}/shared/${shareId}`
    
    setChatSessions(prev => prev.map(c => 
      c.id === chatId 
        ? { ...c, isShared: true, shareId }
        : c
    ))
    
    setShareUrl(url)
    setShareDialogOpen(true)
  }

  // Export chat
  const exportChat = (chatId: string) => {
    const chat = chatSessions.find(c => c.id === chatId)
    if (!chat) return

    const exportData = {
      title: chat.title,
      messages: chat.messages.map(msg => ({
        role: msg.role,
        content: msg.content,
        timestamp: msg.timestamp.toISOString()
      })),
      exportedAt: new Date().toISOString()
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${chat.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const generateTitleFromMessage = (message: string): string => {
    const words = message.split(' ').slice(0, 4).join(' ')
    return words.length > 30 ? words.substring(0, 30) + '...' : words
  }

  // Send message using the original hook
  const handleSendMessage = async () => {
    if (!input.trim() || isLoading || !activeChat) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input.trim(),
      role: 'user',
      timestamp: new Date()
    }

    const currentInput = input.trim()
    setInput('')

    // Update the active chat with user message
    setChatSessions(prev => prev.map(chat => 
      chat.id === activeChatId 
        ? { 
            ...chat, 
            messages: [...chat.messages, userMessage],
            updatedAt: new Date(),
            title: chat.title === 'New Chat' ? generateTitleFromMessage(currentInput) : chat.title
          }
        : chat
    ))

    try {
      // Use the original sendMessage hook
      const response = await sendMessage(currentInput, scrapedItems, collectionId)
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: response || 'I apologize, but I encountered an issue processing your request. Please try again.',
        role: 'assistant',
        timestamp: new Date(),
        error: !!error || !response
      }

      setChatSessions(prev => prev.map(chat => 
        chat.id === activeChatId 
          ? { 
              ...chat, 
              messages: [...chat.messages, assistantMessage],
              updatedAt: new Date()
            }
          : chat
      ))
    } catch (err) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: 'I encountered an error while processing your request. Please try again or refresh the page.',
        role: 'assistant',
        timestamp: new Date(),
        error: true
      }
      
      setChatSessions(prev => prev.map(chat => 
        chat.id === activeChatId 
          ? { 
              ...chat, 
              messages: [...chat.messages, errorMessage],
              updatedAt: new Date()
            }
          : chat
      ))
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleRetry = () => {
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user')
    if (lastUserMessage) {
      setInput(lastUserMessage.content)
      textareaRef.current?.focus()
    }
  }

  const copyToClipboard = async (content: string, messageId: string) => {
    try {
      await navigator.clipboard.writeText(content)
      setCopiedMessageId(messageId)
      setTimeout(() => setCopiedMessageId(null), 2000)
    } catch (err) {
      console.error('Failed to copy text:', err)
    }
  }

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
    } catch (err) {
      console.error('Failed to copy URL:', err)
    }
  }

  const formatTime = (timestamp: Date) => {
    return timestamp.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false
    })
  }

  const formatDate = (date: Date) => {
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today'
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday'
    } else {
      return date.toLocaleDateString()
    }
  }

  return (
    <div className="flex h-full overflow-hidden bg-gradient-to-br from-background to-muted dark:from-background dark:to-card">
      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-80 bg-background/95 dark:bg-card/95 backdrop-blur-md border-r border-border dark:border-border shadow-xl transform transition-transform duration-300 ease-out lg:translate-x-0 lg:static lg:inset-0 flex-shrink-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="flex items-center justify-between p-4 border-b border-border dark:border-border bg-background/50 dark:bg-card/50 backdrop-blur-sm">
            <h2 className="text-lg font-semibold text-foreground dark:text-foreground">Conversations</h2>
            <div className="flex items-center space-x-2">
              <Button 
                  onClick={createNewChat} 
                  size="sm" 
                  variant="ghost" 
                  className="h-8 w-8 p-0 hover:bg-muted dark:hover:bg-secondary text-muted-foreground dark:text-muted-foreground hover:text-foreground dark:hover:text-foreground"
                >
                  <Plus className="h-4 w-4" />
                </Button>
                <Button 
                  onClick={() => setSidebarOpen(false)} 
                  size="sm" 
                  variant="ghost"
                  className="lg:hidden h-8 w-8 p-0 hover:bg-muted dark:hover:bg-secondary text-muted-foreground dark:text-muted-foreground hover:text-foreground dark:hover:text-foreground"
                >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Search */}
          <div className="p-4 border-b border-border dark:border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground dark:text-muted-foreground" />
              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-background dark:bg-input/50 border-border dark:border-border focus:bg-background dark:focus:bg-input transition-colors"
              />
            </div>
          </div>

          {/* Chat List */}
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1">
              {filteredChats.length === 0 ? (
                <div className="text-center py-8">
                  <MessageSquare className="h-12 w-12 text-muted-foreground dark:text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground dark:text-muted-foreground text-sm">
                    {searchQuery ? 'No conversations found' : 'No conversations yet'}
                  </p>
                </div>
              ) : (
                filteredChats.map((chat) => (
                  <div
                    key={chat.id}
                    className={cn(
                      "group relative flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all duration-200",
                      "hover:bg-muted dark:hover:bg-secondary/50 hover:shadow-sm",
                      activeChatId === chat.id 
                        ? "bg-primary/10 dark:bg-primary/20 border border-primary/20 dark:border-primary/30 shadow-sm" 
                        : "hover:border hover:border-border dark:hover:border-border"
                    )}
                    onClick={() => {
                      setActiveChatId(chat.id)
                      setSidebarOpen(false)
                    }}
                  >
                    <div className="flex-1 min-w-0">
                      {editingChatId === chat.id ? (
                        <Input
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onBlur={finishRenaming}
                          onKeyDown={(e) => e.key === 'Enter' && finishRenaming()}
                          className="h-7 text-sm border-none p-0 bg-transparent focus:ring-0"
                          autoFocus
                        />
                      ) : (
                        <>
                          <div className="flex items-center space-x-2 mb-1">
                            <MessageSquare className="h-4 w-4 text-muted-foreground dark:text-muted-foreground shrink-0" />
                            <span className={cn(
                              "font-medium truncate text-sm",
                              activeChatId === chat.id 
                                ? "text-blue-700 dark:text-blue-300" 
                                : "text-slate-700 dark:text-slate-300"
                            )}>
                              {chat.title}
                            </span>
                            {chat.isShared && (
                              <Link2 className="h-3 w-3 text-info dark:text-info shrink-0" />
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground dark:text-muted-foreground">
                            {formatDate(chat.updatedAt)} • {chat.messages.length} messages
                          </div>
                        </>
                      )}
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="opacity-0 group-hover:opacity-100 h-7 w-7 p-0 hover:bg-secondary dark:hover:bg-secondary transition-all duration-200"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem onClick={() => startRenaming(chat.id, chat.title)}>
                          <Edit3 className="h-4 w-4 mr-2" />
                          Rename
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => shareChat(chat.id)}>
                          <Share className="h-4 w-4 mr-2" />
                          Share
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => exportChat(chat.id)}>
                          <Download className="h-4 w-4 mr-2" />
                          Export
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => deleteChat(chat.id)}
                          className="text-destructive dark:text-destructive-foreground focus:text-destructive dark:focus:text-destructive-foreground"
                          disabled={chatSessions.length === 1}
                        >
                          <Trash2 className="h-4 w-4 mr-2 text-red-700" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </div>
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 lg:hidden" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 max-w-full">
        <div className="h-full flex flex-col bg-background/70 dark:bg-card/70 backdrop-blur-md border border-border/50 dark:border-border/50 shadow-xl rounded-none overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border/50 dark:border-border/50 bg-background/80 dark:bg-card/80 backdrop-blur-sm">

            <div className="flex items-center space-x-4">
              <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden h-8 w-8 p-0 hover:bg-muted dark:hover:bg-secondary"
                >
                <Menu className="h-4 w-4" />
              </Button>
              
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Avatar className="h-9 w-9 bg-gradient-to-br text-black dark:text-white shadow-md flex items-center justify-center">
                    <AvatarFallback className="bg-transparent border-0">
                      <Bot className="h-5 w-5 text-black dark:text-white" />
                    </AvatarFallback>
                  </Avatar>
                  {isLoading && (
                    <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-green-500 rounded-full flex items-center justify-center">
                      <RefreshCw className="h-2.5 w-2.5 text-white animate-spin" />
                    </div>
                  )}
                </div>
                
                <div>
                  <h1 className="text-lg font-semibold text-foreground dark:text-foreground flex-shrink-0">
                    {activeChat?.title || 'AI Assistant'}
                  </h1>
                  {isLoading && (
                    <p className="text-info dark:text-info font-medium flex-shrink-0">
                      Thinking...
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
          
          {/* Messages Area */}
          <div className="flex-1 flex flex-col min-h-0">
            <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
              <div className="max-w-4xl mx-auto space-y-6">
                {messages.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="mb-4">
                      <Avatar className="h-16 w-16 bg-gradient-to-br text-black dark:text-white mx-auto shadow-lg flex items-center justify-center">
                        <AvatarFallback className="bg-transparent border-0">
                          <Bot className="h-8 w-8 text-white" />
                        </AvatarFallback>
                      </Avatar>
                    </div>
                    <h3 className="text-xl font-semibold text-foreground dark:text-foreground mb-2">
                      Welcome to WebScraper AI
                    </h3>
                    <p className="text-muted-foreground dark:text-muted-foreground">
                      I'm here to help you analyze documents and answer questions. How can I assist you today?
                    </p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={cn(
                        "flex items-start space-x-4 group",
                        message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                      )}
                    >
                      <Avatar className={cn(
                        "h-8 w-8 shrink-0 shadow-sm flex items-center justify-center",
                        message.role === 'user' 
                          ? "bg-gradient-to-br from-gray-200 to-gray-900" 
                          : "bg-gradient-to-br from-gray-100 to-gray-900"
                      )}>
                        <AvatarFallback className="bg-transparent border-0">
                          {message.role === 'user' ? (
                            <User className="h-4 w-4 text-white" />
                          ) : (
                            <Bot className="h-4 w-4 text-white" />
                          )}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1 min-w-0 max-w-[80%]">
                        <div
                          className={cn(
                            "relative rounded-2xl p-4 shadow-sm transition-all duration-200",
                            message.role === 'user'
                              ? 'bg-gradient-to-br from-black to-black text-white ml-auto' //user message
                              : message.error 
                                ? 'bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/30'
                                : 'bg-muted dark:bg-muted/50 border border-border/50 dark:border-border/50'
                          )}
                        >
                          {message.error && (
                            <div className="flex items-center space-x-2 text-destructive dark:text-destructive-foreground mb-3 pb-3 border-b border-destructive/20 dark:border-destructive/30">
                              <AlertCircle className="h-4 w-4" />
                              <span className="font-medium text-sm">Something went wrong</span>
                            </div>
                          )}
                          
                          <div className="whitespace-pre-wrap leading-relaxed">
                            {message.content}
                          </div>
                          
                          <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/20 dark:border-slate-600/30">
                            <span className={cn(
                              "text-xs font-medium",
                              message.role === 'user' 
                                ? "text-white/70" 
                                : "text-slate-500 dark:text-slate-400"
                            )}>
                              {formatTime(message.timestamp)}
                            </span>
                            
                            {message.role === 'assistant' && !message.error && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-200/50 dark:hover:bg-slate-700/50"
                                onClick={() => copyToClipboard(message.content, message.id)}
                                title="Copy message"
                              >
                                {copiedMessageId === message.id ? (
                                  <Check className="h-3 w-3 text-white" />
                                ) : (
                                  <Copy className="h-3 w-3 text-white" />
                                )}
                              </Button>
                            )}
                          </div>
                        </div>
                        
                        {message.error && message.role === 'assistant' && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-3 text-xs border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-950/20"
                            onClick={handleRetry}
                          >
                            <RefreshCw className="h-3 w-3 mr-1" />
                            Try Again
                          </Button>
                        )}
                      </div>
                    </div>
                  ))
                )}
                
                {isLoading && (
                  <div className="flex items-start space-x-4">
                    <Avatar className="h-8 w-8 shrink-0 shadow-sm flex items-center justify-center">
                      <AvatarFallback className="bg-transparent border-0">
                        <Bot className="h-4 w-4 text-white" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200/50 dark:border-slate-700/50 rounded-2xl p-4 shadow-sm">
                      <div className="flex items-center space-x-2">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" />
                          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:0.1s]" />
                          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                        </div>
                        <span className="text-sm text-slate-600 dark:text-slate-400">AI is thinking...</span>
                      </div>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>
            
            {/* Input Area */}
            <div className="border-t border-border/50 dark:border-border/50 p-4 bg-background/80 dark:bg-card/80 backdrop-blur-sm">
              <div className="max-w-4xl mx-auto">
                <div className="flex items-end space-x-3">
                  <div className="flex-1 relative">
                    <Textarea
                      ref={textareaRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Ask anything about your content..."
                      disabled={isLoading}
                      className="resize-none overflow-hidden min-h-[48px] max-h-[200px] bg-input dark:bg-input/50 border-border dark:border-border focus:bg-background dark:focus:bg-input focus:border-ring dark:focus:border-ring rounded-xl pr-16 py-3 px-4 text-sm transition-all duration-200 shadow-sm"
                      rows={1}
                      aria-label="Message input"
                    />
                    {input.length > 0 && (
                      <div className="absolute bottom-2 right-3 text-xs text-muted-foreground dark:text-muted-foreground">
                        <span className={input.length > 2000 ? 'text-red-500' : ''}>
                          {input.length}/2000
                        </span>
                      </div>
                    )}
                  </div>
                  <Button 
                    onClick={handleSendMessage} 
                    disabled={isLoading || !input.trim() || input.length > 2000}
                    size="icon"
                    className="h-12 w-12 shrink-0  shadow-lg hover:shadow-xl transition-all duration-200 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label="Send message"
                  >
                    {isLoading ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground dark:text-muted-foreground mt-3 text-center">
                  Press <kbd className="px-1.5 py-0.5 bg-muted dark:bg-secondary rounded text-xs font-mono">Enter</kbd> to send, <kbd className="px-1.5 py-0.5 bg-muted dark:bg-secondary rounded text-xs font-mono">Shift+Enter</kbd> for new line
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Share Dialog */}
      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Share className="h-5 w-5 text-white" />
              <span>Share Conversation</span>
            </DialogTitle>
            <DialogDescription>
              Anyone with this link will be able to view this chat conversation.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center space-x-2 p-3 bg-input dark:bg-input/50 rounded-lg border">
              <Input 
                value={shareUrl} 
                readOnly 
                className="flex-1 bg-transparent border-none focus:ring-0 text-sm font-mono" 
              />
              <Button onClick={copyShareUrl} size="sm" variant="ghost" className="shrink-0">
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/30 rounded-lg p-3">
              <p className="text-sm text-amber-800 dark:text-amber-200">
                <AlertCircle className="h-4 w-4 inline mr-1" />
                This chat will be publicly accessible. Make sure it doesn't contain sensitive information.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setShareDialogOpen(false)} className="w-full">
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
