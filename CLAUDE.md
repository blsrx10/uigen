# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UIGen is an AI-powered React component generator with live preview. Users describe React components in natural language, and Claude AI generates them in a virtual file system with real-time preview. Components are generated without writing files to disk - everything runs in an in-memory virtual file system.

## Development Commands

```bash
# Setup (install deps + initialize database)
npm run setup

# Development server with turbopack
npm run dev

# Build production bundle
npm run build

# Run tests (vitest)
npm test

# Lint code
npm run lint

# Database operations
npm run db:reset  # Reset database completely
```

## Architecture Overview

### Core Architecture Pattern

The application uses a **virtual file system** approach where generated React components exist only in memory, never written to disk. This enables:

1. **Real-time component generation**: Claude AI creates files using tool calls
2. **Live preview**: Components render immediately in an iframe sandbox
3. **No file system pollution**: Generated code stays in virtual memory
4. **Component persistence**: Registered users can save projects to database

### Key Components

- **VirtualFileSystem** (`src/lib/file-system.ts`): Core in-memory file system managing component files
- **FileSystemContext** (`src/lib/contexts/file-system-context.tsx`): React context providing file operations and tool call handling
- **ChatContext** (`src/lib/contexts/chat-context.tsx`): Manages AI conversation using Vercel AI SDK
- **API Route** (`src/app/api/chat/route.ts`): Handles Claude AI integration with tool calling

### AI Integration Pattern

The chat interface uses **tool calling** to manipulate the virtual file system:

- `str_replace_editor`: Create, modify files with string replacement
- `file_manager`: Delete, rename files and directories

Tools are executed through `handleToolCall()` in FileSystemContext, which updates the virtual FS and triggers UI refreshes.

### Component Generation Workflow

1. User describes component in chat interface
2. ChatContext sends request to `/api/chat` with current virtual FS state
3. Claude AI generates code using tool calls (str_replace_editor, file_manager)
4. Tool calls update VirtualFileSystem via FileSystemContext
5. PreviewFrame renders updated components in real-time
6. For authenticated users, projects auto-save to Prisma database

### Data Model

- **Users**: Email/password authentication
- **Projects**: Contain serialized messages and virtual file system state
- Anonymous users can work temporarily (tracked in localStorage)

## Key Files and Patterns

### Virtual File System (`src/lib/file-system.ts`)
- Implements tree structure with FileNode interface
- Supports create/read/update/delete operations
- Serialization for database persistence
- Path normalization and parent directory creation

### Authentication (`src/lib/auth.ts`)
- JWT-based sessions with cookies
- Bcrypt password hashing
- Session middleware for protected routes

### Component Generation Prompt (`src/lib/prompts/generation.tsx`)
- Always creates `/App.jsx` as root component
- Uses Tailwind CSS for styling (no hardcoded styles)
- Import alias pattern: `@/` for non-library imports
- No HTML files - React components only

### Preview System
- **PreviewFrame** (`src/components/preview/PreviewFrame.tsx`): Sandboxed iframe for component rendering
- **CodeEditor** (`src/components/editor/CodeEditor.tsx`): Monaco editor for code viewing/editing
- **FileTree** (`src/components/editor/FileTree.tsx`): Virtual file system browser

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Frontend**: React 19, TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: Prisma with SQLite
- **AI**: Claude via Anthropic API using Vercel AI SDK
- **Testing**: Vitest with Testing Library
- **Code Editor**: Monaco Editor
- **UI Components**: Radix UI primitives

## Development Notes

- **Node Compatibility**: Uses `node-compat.cjs` for compatibility layer
- **Database**: SQLite for development, easily configurable for production
- **API Key Optional**: Project runs without Anthropic API key (returns static code)
- **Virtual FS Root**: All operations happen at `/` level in virtual file system
- **Component Entry Point**: Every project must have `/App.jsx` as root component
- **Comments**: Use comments sparingly, only for complex code that isn't self-evident

## Testing

- Unit tests for core utilities (file-system, jsx-transformer)
- Component tests for chat interface, file tree, markdown renderer
- Test files located alongside source in `__tests__` directories
- Run single test: `npm test -- <test-file-pattern>`