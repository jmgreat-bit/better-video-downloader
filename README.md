# Better Video Downloader

A modern Chrome extension for downloading videos, including HLS/m3u8 streams.

![Demo](https://via.placeholder.com/600x300?text=Better+Video+Downloader)

## Features

- 🎬 **HLS/m3u8 Download** - Downloads streams using your local FFmpeg
- 📥 **MP4 Direct Download** - Standard browser download for MP4 files  
- 📋 **yt-dlp Command** - One-click copy for CLI users
- 🌙 **Dark Mode UI** - Modern, clean interface

## Installation

### Step 1: Build the Extension

```bash
git clone https://github.com/YOUR_USERNAME/better-video-downloader.git
cd better-video-downloader
npm install
npm run build
```

### Step 2: Load in Chrome

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked** → Select the `dist` folder
4. Copy your **Extension ID**

### Step 3: Install Native Host (for HLS downloads)

1. Open the `native-host` folder
2. Edit `com.betterdownloader.ffmpeg.json`:
   - Update the `path` to point to your `ffmpeg_host.py`
   - Replace `EXTENSION_ID_PLACEHOLDER` with your Extension ID
3. Run `install.bat` as Administrator

> **Note:** You need [FFmpeg](https://ffmpeg.org/download.html) installed. Update the path in `ffmpeg_host.py` if needed.

## Tech Stack

- React + TypeScript
- Vite
- TailwindCSS
- Chrome Extension Manifest V3
- Native Messaging API

## License

MIT
