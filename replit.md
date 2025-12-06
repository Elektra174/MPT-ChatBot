# МПТ Терапевт (MPT Therapist)

## Overview
MPT Therapist is an intelligent AI-powered psychological therapy assistant based on Meta-Personal Therapy (MPT) methodology. It provides guided therapeutic conversations in Russian, helping users explore their emotional states, discover deep needs, and find new ways of acting.

## Project Type
Static frontend application (HTML/CSS/JavaScript) with Cerebras AI integration

## Technology Stack
- Pure JavaScript (no frameworks)
- HTML5 / CSS3
- Cerebras AI API (llama-4-scout-17b-16e-instruct model) for intelligent chat
- LocalStorage for session persistence and API key storage
- Markdown-it for message formatting

## Project Structure
- `index.html` - Main application interface
- `script.js` - Application logic with intelligent MPT bot implementation
- `styles.css` - Application styling
- `mpt_scripts.json` - Additional therapy script configurations
- `server.py` - Development server for serving static files

## Key Features

### Intelligent Bot Capabilities
1. **Flexible Mode Switching**
   - Scripted mode - structured therapeutic work following MPT scenarios
   - Free mode - open therapeutic conversation
   - Automatic detection of when to switch modes

2. **Intelligent Analysis**
   - Emotion recognition from user messages
   - Pattern detection (anxiety, sadness, anger, fear, shame, guilt, fatigue)
   - Deep need identification behind behaviors
   - Body sensation tracking

3. **Adaptive Behavior**
   - Support for deviations from scripts
   - Alternative approach suggestions
   - Full session context awareness

4. **Insights and Recommendations**
   - Automatic session analysis
   - Personalized recommendations
   - Practical steps for implementation

5. **Natural Communication**
   - Supportive, empathetic style
   - Open questions for exploration
   - Professional therapeutic distance

### Therapy Scenarios
- Energy and motivation issues (burnout, procrastination, lack of energy)
- Relationship conflicts (irritation, conflicts, loneliness)
- Emotions and fears (anxiety, fear, guilt, shame)
- Goal setting and decision-making (indecision, goals, desire for change)
- Money and career concerns (money fear, career growth, self-worth)
- Self-relationship and acceptance (self-criticism, self-love, perfectionism)

### Session Management
- Create new sessions
- Save/load sessions with full history
- API key management (stored locally in browser)

## Development
The application runs on a simple Python HTTP server on port 5000. The server includes cache-control headers to ensure fresh content loads during development.

## Deployment
Configured for static deployment on Replit. The public directory is the root folder containing all static assets.

## API Requirements
Users need to provide their own Cerebras API key to use the chat functionality:
1. Click the "API" button in the top right corner
2. Enter your Cerebras API key
3. The key is stored locally in the browser's localStorage

## How the Bot Works

1. User sends a message
2. Bot analyzes:
   - Emotional background
   - Behavioral patterns
   - Potential needs
   - Deviations from script
3. Bot chooses response strategy:
   - Continue with script
   - Support deviation
   - Suggest new approach
4. Saves insights for session summary

## Replit Environment Setup

### Development Environment
- **Python Version**: Python 3.11
- **Development Server**: Simple HTTP server (`server.py`) on port 5000
- **Workflow**: "Web Server" - runs `python server.py`
- **Host Configuration**: Server binds to `0.0.0.0:5000` to work with Replit's proxy
- **Cache Control**: Development server includes no-cache headers for fresh content during development

### Deployment Configuration
- **Deployment Type**: Static deployment
- **Public Directory**: Root folder (`.`)
- **Static Files**: `index.html`, `styles.css`, `script.js`, `mpt_scripts.json`
- **No Build Required**: Pure HTML/CSS/JavaScript application

### How to Run
1. The "Web Server" workflow is automatically configured and running
2. The application is accessible via the Replit webview
3. Users need to provide their own Cerebras API key to use chat functionality

### External Dependencies
- Font Awesome 6.4.0 (CDN)
- Markdown-it 13.0.1 (CDN)
- Cerebras AI API (requires user's API key)

## Recent Changes
- 2024-12-06: Enhanced therapy session flow and UX improvements
  - Added autofocus on input field after sending messages for seamless interaction
  - Created dedicated "Request Investigation" script for formulating client's therapeutic request
  - Created "First Session" script for introducing MPT method and body awareness
  - Enhanced SYSTEM_PROMPT with structured session phases (request investigation → first session → main work → closing)
  - Added session phase tracking and automatic script selection based on client's issue keywords
  - Bot now starts with request formulation, then first session introduction, then selects appropriate scripts
  - AI uses scripts as guidelines, generating human-like responses instead of verbatim questions
- 2024-12-06: GitHub import successfully configured for Replit environment
  - Installed Python 3.11 module for development server
  - Configured "Web Server" workflow to run on port 5000 with webview
  - Set up static deployment configuration (public directory: root)
  - Added .gitignore file for Python cache and development files
  - Verified application loads correctly with all static assets
  - Server properly configured with 0.0.0.0 binding and cache-control headers
- 2024-12-04: Major improvement to bot's conversational behavior
  - Added warm, varied greetings (5 different variations) that rotate randomly
  - Bot now asks "с чем ты пришёл?" first instead of jumping into therapy questions
  - Implemented conversation stage tracking (greeting → exploring → working → closing)
  - Rewrote system prompt to teach AI natural conversation flow
  - Scripts are now used as guidelines, not copied verbatim
  - Bot adapts questions to context and responds to what user actually said
  - Improved fallback responses for different conversation stages
- 2024-12-04: Enhanced bot with intelligent AI capabilities
  - Added comprehensive MPT system prompt
  - Implemented real Cerebras API integration
  - Added emotion and pattern recognition
  - Added mode switching (scripted/free)
  - Added session insights and analysis
  - Improved fallback responses with MPT methodology
