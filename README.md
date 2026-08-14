<div align="center">
  <img src="./public/logo.png" alt="hi-volume logo" width="100" />
  <h1>hi-volume</h1>
  <p><strong>Just Press Play.</strong> A beautifully designed, highly immersive music streaming application.</p>
</div>

---

## 🌟 Overview

**hi-volume** is a premium, web-based music streaming platform built to prioritize aesthetics, discovery, and performance. Powered by the **YouTube Data API v3**, it dynamically curates trending music based on your geographic region and selected language. 

With a stunning **glassmorphism UI**, dynamic ambient wallpapers, and a sweeping mesh-gradient full-screen player, hi-volume delivers an immersive listening experience that feels native and premium.

<img width="1913" height="901" alt="Screenshot 2026-08-14 231343" src="https://github.com/user-attachments/assets/dcb7d40b-1b66-4b0a-915b-31e3ead575ba" />


## ✨ Key Features

- **Geographic Auto-Discovery:** Automatically detects your local region on launch and populates the homepage with trending hits in your native language (e.g., auto-defaults to Hindi Top 20 for users in India).
- **Glassmorphism Interface:** A completely custom, frosted-glass UI with floating components, soft curves, and beautiful blur effects.
- **Dynamic Ambient Backgrounds:** Every page load pulls a stunning, high-resolution liquid abstract wallpaper.
- **Cinematic Full-Screen Player:** Maximizing the player reveals an incredibly smooth, animated mesh-gradient background inspired by top-tier streaming services (like Apple Music).
- **YouTube API Integration:** Seamlessly searches and streams high-quality single tracks globally, smartly filtering out massive 1-hour compilations to ensure true track-by-track playback.
- **Instant Theme Toggling:** Flawless transition between Dark and Light mode with a single click, dynamically adjusting all background overlays and text colors.

## 🚀 Tech Stack

- **Framework:** React 18 / Vite
- **Styling:** Custom CSS (Glassmorphism, CSS Variables, Keyframe Animations)
- **Data/Backend:** YouTube Data API v3 (`react-youtube`)
- **Icons:** Lucide React

## 🛠️ Installation & Setup

To run this project locally, you will need a YouTube Data API Key.

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yashbw/hi-volume-music.git
   cd hi-volume-music/hi-volume
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env` file in the root directory and add your YouTube API Key:
   ```env
   VITE_YOUTUBE_API_KEY=your_api_key_here
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to `http://localhost:5173` to see the app running live!

## 📱 Mobile Preview (Capacitor Ready)

This app is structurally prepared to be wrapped into a native Android `.apk` using CapacitorJS. Because it uses standard responsive CSS (`clamp()`, `flexbox`), the floating player and album cards adapt perfectly to mobile screens.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/yashbw/hi-volume-music/issues).

---

<div align="center">
  <p>Built with ❤️ by <a href="https://github.com/yashbw">Yash</a></p>
  <p>© 2026 hi-volume. All rights reserved.</p>
</div>
