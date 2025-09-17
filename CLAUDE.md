# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js web application that converts PDF bank statements to CSV format. The app allows users to upload PDF files and extracts transaction data using PDF parsing algorithms, then exports the data as downloadable CSV files.

## Commands

### Development
```bash
npm run dev        # Start development server on http://localhost:3000
npm run build      # Build for production
npm start          # Start production server
npm run lint       # Run ESLint for code quality checks
```

## Architecture

### Core Structure
- **Next.js Pages Router**: Uses traditional pages directory structure
- **API Route**: Single conversion endpoint at `/api/convert.js`
- **Frontend**: React component in `pages/index.js` with drag-and-drop file upload
- **PDF Processing**: Server-side parsing using `pdf-parse` library
- **CSV Generation**: Uses `json2csv` library for structured data export

### Key Components
- **File Upload Handler**: Drag-and-drop interface with file validation (PDF only, 10MB limit)
- **PDF Parser**: Extracts text from PDF and identifies transaction patterns using regex
- **Transaction Parser**: Converts unstructured text to structured transaction data (date, description, amount, balance)
- **CSV Generator**: Transforms transaction objects to downloadable CSV format

### Data Flow
1. User uploads PDF via drag-and-drop or file picker
2. File sent to `/api/convert` endpoint via FormData
3. Server uses `multer` for file handling and `pdf-parse` for text extraction
4. Custom parsing logic identifies transaction patterns using regex
5. Transactions converted to CSV using `json2csv`
6. CSV returned to frontend for download

### Technology Stack
- **Frontend**: Next.js, React, Tailwind CSS, Lucide React icons
- **Backend**: Next.js API routes, multer, pdf-parse, json2csv
- **Styling**: Tailwind CSS with custom neon/gradient effects
- **File Processing**: Server-side with temporary file storage in `/tmp/`

### File Structure
- `pages/index.js`: Main UI component with upload/download interface
- `pages/api/convert.js`: PDF processing and CSV conversion endpoint
- `pages/_app.js`: Next.js app wrapper
- `tailwind.config.js`: Tailwind CSS configuration
- `next.config.js`: Next.js configuration with React strict mode