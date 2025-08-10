#!/usr/bin/env node

const fs = require('fs')
const path = require('path')

console.log('🚀 Setting up WebScraper app...')

// Create necessary directories
const directories = [
  'public/icons',
  'public/images',
  'lib/db',
  'components/ui'
]

directories.forEach(dir => {
  const fullPath = path.join(process.cwd(), dir)
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true })
    console.log(`✅ Created directory: ${dir}`)
  }
})

// Create placeholder icon files
const iconSizes = [192, 512]
iconSizes.forEach(size => {
  const iconPath = path.join(process.cwd(), 'public', `icon-${size}x${size}.png`)
  if (!fs.existsSync(iconPath)) {
    // Create a simple placeholder file
    fs.writeFileSync(iconPath, '')
    console.log(`✅ Created placeholder icon: icon-${size}x${size}.png`)
  }
})

console.log('✨ Setup complete! Run "npm run dev" to start the development server.')
