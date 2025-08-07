'use client'

import { useState, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { 
  Copy, 
  Download, 
  Play, 
  AlertCircle, 
  CheckCircle, 
  Search,
  Clock,
  Eye,
  Calendar,
  User,
  FileText,
  Hash,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Loader2
} from 'lucide-react'
import { ScrapedData } from '@/lib/types'

interface TranscriptSegment {
  start: number
  dur: number
  text: string
}

interface YouTubeTranscriptProps {
  data: ScrapedData & {
    transcript?: string
    transcriptSegments?: TranscriptSegment[]
    transcriptError?: string
    videoId?: string
    duration?: number
    viewCount?: number
    publishDate?: string
  }
  showVideoEmbed?: boolean
}

export function YouTubeTranscript({ data, showVideoEmbed = false }: YouTubeTranscriptProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [searchResults, setSearchResults] = useState<Array<{ index: number; text: string; timestamp?: number }>>([])
  const [selectedSegment, setSelectedSegment] = useState<number | null>(null)
  const [isExpanded, setIsExpanded] = useState(false)
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copying' | 'copied'>('idle')
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'downloading' | 'downloaded'>('idle')
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  // Search through transcript
  const handleSearch = (term: string) => {
    setIsSearching(true)
    setSearchTerm(term)
    
    if (!term || !data.transcript) {
      setSearchResults([])
      setIsSearching(false)
      return
    }

    // Search in transcript segments if available
    if (data.transcriptSegments) {
      const results = data.transcriptSegments
        .map((segment, index) => ({ ...segment, index }))
        .filter(segment => 
          segment.text.toLowerCase().includes(term.toLowerCase())
        )
        .map(segment => ({
          index: segment.index,
          text: segment.text,
          timestamp: segment.start
        }))
      
      setSearchResults(results)
    } else {
      // Simple text search if no segments
      const sentences = data.transcript.split(/[.!?]+/).filter(s => s.trim())
      const results = sentences
        .map((sentence, index) => ({ sentence: sentence.trim(), index }))
        .filter(item => 
          item.sentence.toLowerCase().includes(term.toLowerCase())
        )
        .map(item => ({
          index: item.index,
          text: item.sentence,
        }))
      
      setSearchResults(results)
    }
    
    setIsSearching(false)
  }

  const handleCopyTranscript = async () => {
    if (!data.transcript) return
    
    setCopyStatus('copying')
    try {
      await navigator.clipboard.writeText(data.transcript)
      setCopyStatus('copied')
      setTimeout(() => setCopyStatus('idle'), 2000)
    } catch (error) {
      setCopyStatus('idle')
    }
  }

  const handleDownloadTranscript = () => {
    if (!data.transcript) return
    
    setDownloadStatus('downloading')
    
    // Create different formats
    const formats = {
      txt: data.transcript,
      srt: generateSRT(),
      json: JSON.stringify({
        title: data.title,
        author: data.author,
        url: data.url,
        duration: data.duration,
        transcript: data.transcript,
        segments: data.transcriptSegments,
        extractedAt: new Date().toISOString()
      }, null, 2)
    }
    
    const format = 'txt' // Could make this selectable
    const content = formats[format as keyof typeof formats]
    const mimeType = {
      txt: 'text/plain',
      srt: 'text/plain', 
      json: 'application/json'
    }[format] || 'text/plain'
    
    const blob = new Blob([content], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${data.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_transcript.${format}`
    a.click()
    URL.revokeObjectURL(url)
    
    setDownloadStatus('downloaded')
    setTimeout(() => setDownloadStatus('idle'), 2000)
  }

  const generateSRT = (): string => {
    if (!data.transcriptSegments) return data.transcript || ''
    
    return data.transcriptSegments
      .map((segment, index) => {
        const startTime = formatSRTTime(segment.start)
        const endTime = formatSRTTime(segment.start + segment.dur)
        return `${index + 1}\n${startTime} --> ${endTime}\n${segment.text}\n`
      })
      .join('\n')
  }

  const formatSRTTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = Math.floor(seconds % 60)
    const millisecs = Math.floor((seconds % 1) * 1000)
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')},${millisecs.toString().padStart(3, '0')}`
  }

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = Math.floor(seconds % 60)
    
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const formatDate = (dateString: string): string => {
    try {
      return new Date(dateString).toLocaleDateString()
    } catch {
      return dateString
    }
  }

  const jumpToSegment = (timestamp: number) => {
    setSelectedSegment(timestamp)
    // In a real implementation, you might want to sync with video player
  }

  const getTranscriptStats = () => {
    if (!data.transcript) return null
    
    const sentences = data.transcript.split(/[.!?]+/).filter(s => s.trim()).length
    const avgWordsPerSentence = Math.round(data.wordCount / sentences)
    const estimatedReadingTime = Math.ceil(data.wordCount / 200) // 200 WPM average
    const estimatedSpeakingTime = data.duration ? Math.round(data.duration / 60) : null
    
    return {
      sentences,
      avgWordsPerSentence,
      estimatedReadingTime,
      estimatedSpeakingTime
    }
  }

  const stats = getTranscriptStats()

  return (
    <div className="space-y-6">
      {/* Video Embed */}
      {showVideoEmbed && data.videoId && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Play className="h-5 w-5 mr-2 text-red-600" />
              Video Player
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="aspect-video bg-black rounded-lg overflow-hidden">
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${data.videoId}${selectedSegment ? `?start=${Math.floor(selectedSegment)}` : ''}`}
                title={data.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Video Information Card */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <CardTitle className="text-xl leading-tight">{data.title}</CardTitle>
              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                <div className="flex items-center">
                  <User className="h-4 w-4 mr-1" />
                  {data.author}
                </div>
                {data.duration && (
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    {formatTime(data.duration)}
                  </div>
                )}
                {data.viewCount && (
                  <div className="flex items-center">
                    <Eye className="h-4 w-4 mr-1" />
                    {data.viewCount.toLocaleString()}
                  </div>
                )}
                {data.publishDate && (
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    {formatDate(data.publishDate)}
                  </div>
                )}
              </div>
            </div>
            <Button variant="outline" size="sm" asChild>
              <a href={data.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4 mr-2" />
                Open in YouTube
              </a>
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Transcript Status */}
      {data.transcript ? (
        <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-700 dark:text-green-300">
            <strong>Transcript Available:</strong> Successfully extracted {data.wordCount} words
            {data.transcriptSegments && ` across ${data.transcriptSegments.length} segments`} from the video.
          </AlertDescription>
        </Alert>
      ) : (
        <Alert className="border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
          <AlertCircle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-700 dark:text-yellow-300">
            <strong>No Transcript Available:</strong> {data.transcriptError || 'This video does not have captions enabled or the transcript could not be extracted.'}
          </AlertDescription>
        </Alert>
      )}

      {data.transcript && (
        <Tabs defaultValue="transcript" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="transcript">Transcript</TabsTrigger>
            <TabsTrigger value="segments">Segments</TabsTrigger>
            <TabsTrigger value="analysis">Analysis</TabsTrigger>
          </TabsList>

          {/* Transcript Tab */}
          <TabsContent value="transcript" className="space-y-4">
            {/* Search and Actions */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search transcript..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-9"
                />
                {isSearching && (
                  <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 animate-spin" />
                )}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleCopyTranscript} disabled={copyStatus === 'copying'}>
                  {copyStatus === 'copying' ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Copy className="h-4 w-4 mr-2" />
                  )}
                  {copyStatus === 'copied' ? 'Copied!' : 'Copy'}
                </Button>
                <Button variant="outline" onClick={handleDownloadTranscript} disabled={downloadStatus === 'downloading'}>
                  {downloadStatus === 'downloading' ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4 mr-2" />
                  )}
                  {downloadStatus === 'downloaded' ? 'Downloaded!' : 'Download'}
                </Button>
              </div>
            </div>

            {/* Search Results */}
            {searchTerm && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">
                    Search Results ({searchResults.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {searchResults.length > 0 ? (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {searchResults.map((result, index) => (
                        <div
                          key={index}
                          className="p-3 bg-muted/50 rounded-lg cursor-pointer hover:bg-muted transition-colors"
                          onClick={() => result.timestamp && jumpToSegment(result.timestamp)}
                        >
                          <p className="text-sm">
                            {result.text.length > 150 
                              ? `${result.text.substring(0, 150)}...` 
                              : result.text
                            }
                          </p>
                          {result.timestamp && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {formatTime(result.timestamp)}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-4">
                      No results found for "{searchTerm}"
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Transcript Content */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <FileText className="h-5 w-5 mr-2" />
                    Full Transcript
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsExpanded(!isExpanded)}
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="h-4 w-4 mr-1" />
                        Collapse
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-4 w-4 mr-1" />
                        Expand
                      </>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea 
                  className={isExpanded ? "h-[70vh]" : "h-96"}
                  ref={scrollAreaRef}
                >
                  <div className="prose prose-sm max-w-none dark:prose-invert">
                    <div className="whitespace-pre-wrap text-sm leading-relaxed font-mono bg-muted/30 p-4 rounded-lg">
                      {data.transcript}
                    </div>
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Segments Tab */}
          <TabsContent value="segments" className="space-y-4">
            {data.transcriptSegments ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Hash className="h-5 w-5 mr-2" />
                    Transcript Segments ({data.transcriptSegments.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-3">
                      {data.transcriptSegments.map((segment, index) => (
                        <div
                          key={index}
                          className={`p-3 rounded-lg border cursor-pointer transition-all ${
                            selectedSegment === segment.start
                              ? 'border-primary bg-primary/10'
                              : 'border-border hover:bg-muted/50'
                          }`}
                          onClick={() => jumpToSegment(segment.start)}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <Badge variant="outline" className="text-xs">
                              {formatTime(segment.start)}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {segment.dur.toFixed(1)}s
                            </span>
                          </div>
                          <p className="text-sm leading-relaxed">{segment.text}</p>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <Hash className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Segments Available</h3>
                  <p className="text-muted-foreground">
                    Transcript segments with timestamps are not available for this video.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Analysis Tab */}
          <TabsContent value="analysis" className="space-y-4">
            {stats && (
              <>
                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-blue-600">{data.wordCount}</p>
                        <p className="text-sm text-muted-foreground">Words</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-green-600">{stats.sentences}</p>
                        <p className="text-sm text-muted-foreground">Sentences</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-orange-600">{stats.estimatedReadingTime}</p>
                        <p className="text-sm text-muted-foreground">Min Read</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-purple-600">{data.transcript.length}</p>
                        <p className="text-sm text-muted-foreground">Characters</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Additional Stats */}
                <Card>
                  <CardHeader>
                    <CardTitle>Content Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium mb-2">Reading Statistics</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Average words per sentence:</span>
                            <span className="font-medium">{stats.avgWordsPerSentence}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Estimated reading time:</span>
                            <span className="font-medium">{stats.estimatedReadingTime} minutes</span>
                          </div>
                          {stats.estimatedSpeakingTime && (
                            <div className="flex justify-between">
                              <span>Actual video duration:</span>
                              <span className="font-medium">{stats.estimatedSpeakingTime} minutes</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">Keywords</h4>
                        <div className="flex flex-wrap gap-2">
                          {data.keywords.slice(0, 15).map((keyword, index) => (
                            <Badge key={index} variant="secondary">
                              {keyword}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>
        </Tabs>
      )}

      {/* No Transcript Fallback */}
      {!data.transcript && (
        <Card>
          <CardContent className="text-center py-12">
            <Play className="h-16 w-16 mx-auto text-muted-foreground mb-6" />
            <h3 className="text-xl font-semibold mb-3">No Transcript Available</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              This video doesn't have captions enabled or the transcript couldn't be extracted. 
              You can still watch the video using the link above.
            </p>
            <Button variant="outline" asChild>
              <a href={data.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4 mr-2" />
                Watch on YouTube
              </a>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}