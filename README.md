# AI Coding Platform

An AI-powered coding platform that executes code, tests for errors, and integrates with multiple AI models similar to Manus.

## Features

- **Multi-Language Code Execution**: Run Python, JavaScript, and Node.js code in a sandboxed environment
- **AI Chat Assistant**: Get coding help from AI with detailed explanations and suggestions
- **Error Detection & Testing**: Automatic error detection with clear error messages and stack traces
- **Conversation Management**: Organize your coding sessions with multiple conversations
- **Monaco Code Editor**: Professional code editing experience with syntax highlighting
- **Real-time Execution Results**: See code output and errors immediately after execution

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS 4, Monaco Editor
- **Backend**: Node.js, Express, tRPC 11
- **Database**: MySQL/TiDB with Drizzle ORM
- **AI Integration**: Multi-model support (OpenAI, Anthropic, Gemini, etc.)
- **Authentication**: Manus OAuth

## Getting Started

### Prerequisites

- Node.js 22.x
- pnpm 10.x
- MySQL/TiDB database

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Tipingouin17/dev_helper.git
cd dev_helper
```

2. Install dependencies:
```bash
pnpm install
```

3. Set up environment variables (see `.env.example`)

4. Push database schema:
```bash
pnpm db:push
```

5. Start the development server:
```bash
pnpm dev
```

The platform will be available at `http://localhost:3000`

## Project Structure

```
├── client/               # Frontend React application
│   ├── src/
│   │   ├── pages/       # Page components
│   │   ├── components/  # Reusable UI components
│   │   └── lib/         # tRPC client and utilities
├── server/              # Backend Express + tRPC server
│   ├── routers.ts       # tRPC API routes
│   ├── db.ts            # Database query helpers
│   ├── codeExecution.ts # Code execution service
│   └── aiService.ts     # AI integration service
├── drizzle/             # Database schema and migrations
└── shared/              # Shared types and constants
```

## Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm test` - Run vitest tests
- `pnpm db:push` - Push database schema changes

## Features in Detail

### Code Execution

The platform supports executing code in three languages:
- **Python**: Full Python 3.11 support with common libraries
- **JavaScript**: Browser-compatible JavaScript execution
- **Node.js**: Server-side JavaScript with Node.js runtime

### AI Chat

Integrated AI assistant provides:
- Code explanations and documentation
- Debugging assistance
- Code optimization suggestions
- Best practices recommendations

### Error Handling

Comprehensive error detection:
- Syntax errors
- Runtime errors
- Execution timeouts
- Clear error messages with stack traces

## Development

### Running Tests

```bash
pnpm test
```

### Database Migrations

```bash
pnpm db:push
```

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
