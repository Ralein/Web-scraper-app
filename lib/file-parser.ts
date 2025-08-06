// Mock file parser - replace with actual PDF/DOC parsing libraries
export class FileParser {
  static async parseFile(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      
      reader.onload = (event) => {
        const result = event.target?.result as string
        
        // Mock parsing based on file type
        if (file.type === 'text/plain') {
          resolve(result)
        } else if (file.type === 'application/pdf') {
          // Mock PDF content extraction
          resolve(`Extracted content from PDF: ${file.name}\n\nThis is mock content extracted from the PDF file. In a real implementation, you would use a library like pdf-parse or PDF.js to extract the actual text content.`)
        } else if (file.type.includes('word') || file.name.endsWith('.docx')) {
          // Mock Word document content extraction
          resolve(`Extracted content from Word document: ${file.name}\n\nThis is mock content extracted from the Word document. In a real implementation, you would use a library like mammoth.js to extract the actual text content.`)
        } else {
          resolve(`Content from ${file.name}\n\nUnsupported file type. Mock content provided.`)
        }
      }
      
      reader.onerror = () => {
        reject(new Error('Failed to read file'))
      }
      
      if (file.type === 'text/plain') {
        reader.readAsText(file)
      } else {
        reader.readAsArrayBuffer(file)
      }
    })
  }
  
  static getSupportedTypes(): string[] {
    return [
      'text/plain',
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword'
    ]
  }
  
  static isSupported(file: File): boolean {
    return this.getSupportedTypes().includes(file.type) || 
           file.name.endsWith('.txt') || 
           file.name.endsWith('.pdf') || 
           file.name.endsWith('.docx') || 
           file.name.endsWith('.doc')
  }
}
