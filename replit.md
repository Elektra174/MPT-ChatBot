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

## Recent Changes
- 2024-12-04: Initial import and Replit environment setup
- 2024-12-04: Enhanced bot with intelligent AI capabilities
  - Added comprehensive MPT system prompt
  - Implemented real Cerebras API integration
  - Added emotion and pattern recognition
  - Added mode switching (scripted/free)
  - Added session insights and analysis
  - Improved fallback responses with MPT methodology
