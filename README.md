# Gemtracks – Music Video Generator

A full-stack web application that generates custom music videos by combining audio tracks with synchronized lyrics, visual effects, AI-generated backgrounds, and customizable logos. The application provides an intuitive interface for creating professional-looking music videos with various visual elements.

## 🎵 Features

### Core Functionality
- **Audio Processing**: Upload and process audio files with real-time BPM detection
- **Lyric Synchronization**: Parse and display synchronized lyrics (.lrc format supported)
- **Visual Effects**: Multiple visualizer options that react to audio
- **AI Background Generation**: Generate custom backgrounds using OpenAI's DALL-E API
- **Logo Integration**: Add and position custom logos on videos
- **Video Export**: Render and export complete music videos

### Advanced Features
- **Real-time Preview**: Live preview of the final video output
- **User Authentication**: Mock authentication system with subscription tiers
- **Responsive Design**: Mobile-friendly interface
- **Audio Analysis**: Beat detection and tempo analysis
- **Custom Styling**: Multiple visual themes and customization options

## 🛠️ Technology Stack

### Frontend
- **React 19.1.1**: Modern React with hooks and context
- **React Router**: Client-side routing
- **p5.js**: Canvas-based graphics and visualizations
- **Audiomotion Analyzer**: Advanced audio visualization
- **Liricle**: Lyric parsing and synchronization
- **OpenAI Integration**: AI image generation

### Backend
- **Node.js**: Server runtime
- **Express.js**: Web framework
- **OpenAI API**: AI image generation
- **Multer**: File upload handling
- **Canvas**: Server-side image processing
- **FFmpeg**: Audio/video processing

### Database
- **MySQL**: User data and session management
- **TypeScript**: Type-safe database connections

## 📁 Project Structure

```
spr25-groups-spr25-groups/
├── frontend/                 # React frontend application
│   ├── public/              # Static assets
│   │   ├── audio-test/      # Test audio files
│   │   ├── background/      # Background images
│   │   ├── images/          # UI images
│   │   ├── lyrics/          # Sample lyric files
│   │   └── visualisers/     # Visualizer assets
│   └── src/
│       ├── auth/            # Authentication components
│       ├── contexts/        # React contexts
│       ├── RenderEngine/    # Core video rendering engine
│       │   ├── components/  # Rendering components
│       │   └── helper/      # Utility functions
│       ├── styles/          # CSS stylesheets
│       └── UI/              # User interface components
├── Backend/                 # Express.js backend
├── db/                      # Database configuration
└── Legacy files/            # Static HTML/CSS files
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- MySQL database
- OpenAI API key (for AI image generation)

---

## Notes
- **home-responsive.css** is included in **/assets** but **not linked** in the project.  
  - We tested it but decided to rely on **custom desktop-only CSS** for simplicity.  
  - They are kept for reference in case we later extend to mobile views or need the client’s exact styles.  
  - The UI currently has **no functionality** (uploading, syncing, rendering). These will be added by the backend team.

---

## Contributors
- **Aditi Patel** 
- **Mobeena Petr**
- **Steven Pham **
- **Jarrod Zamora  ** 
