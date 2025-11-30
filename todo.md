# AI Coding Platform TODO

## Database Schema
- [x] Create conversations table for chat history
- [x] Create messages table for individual messages
- [x] Create code_executions table for tracking code runs
- [x] Create ai_models table for available AI models configuration

## Backend Features
- [x] Implement code execution engine (Python, JavaScript, Node.js support)
- [x] Add code execution sandboxing and error handling
- [x] Integrate multiple AI model providers (OpenAI, Anthropic, Gemini, etc.)
- [x] Create tRPC procedures for code execution
- [x] Create tRPC procedures for AI chat
- [x] Create tRPC procedures for conversation management
- [ ] Add streaming support for AI responses
- [x] Implement code error detection and testing

## Frontend Features
- [x] Create code editor component with syntax highlighting
- [x] Build chat interface for AI interaction
- [x] Add conversation history sidebar
- [x] Implement code execution output display
- [ ] Add AI model selector dropdown
- [x] Create new conversation functionality
- [x] Add code language selector
- [ ] Implement real-time streaming of AI responses
- [x] Add error display and handling UI
- [x] Create execution history viewer

## Testing & Polish
- [x] Write vitest tests for code execution
- [x] Write vitest tests for AI integration
- [ ] Test multi-model switching
- [x] Test error handling scenarios
- [x] Polish UI/UX

## Bug Fixes
- [x] Fix code execution result not displaying after running code (missing refetch)
