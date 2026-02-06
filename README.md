# Rhythm Trainer

A modern, web-based tool designed to help musicians master hand independence and timing accuracy through real-time MIDI feedback.

## 🚀 Features

- **MIDI Integration**: Connect any MIDI controller to receive instant feedback on your timing.
- **Hand Independence**: Automatic keyboard splitting at Middle C (C3) to differentiate between left-hand (emerald) and right-hand (blue) rhythms.
- **Real-time Accuracy Analysis**: Visual feedback shows whether your hits are early, late, or perfectly timed relative to the programmed sequence.
- **Programmable Sequencer**: Customize rhythms across multiple bars with adjustable beats per bar and tempo (BPM).
- **Interactive Visualizer**: A scrolling timeline that tracks your performance against the target rhythm.
- **Audio Engine**: High-performance audio powered by Tone.js with dedicated metronome and hit-feedback synthesis.
- **Easy Sharing**: Encode your programmed rhythms into the URL hash to share exercises with others.

## 🛠 Tech Stack

- **Framework**: React 19
- **Audio**: Tone.js
- **MIDI**: WebMidi.js
- **Styling**: Tailwind CSS 4.0
- **Icons**: Lucide React
- **Build Tool**: Vite

## 🏃 Getting Started

### Prerequisites

- Node.js (Latest LTS recommended)
- A browser with Web MIDI support (Chrome, Edge, Opera)
- (Optional) A MIDI controller connected to your computer

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open your browser to the local server address (usually `http://localhost:5173`).

## 🎹 How to Use

1. **Connect MIDI**: Ensure your MIDI controller is connected and select it from the dropdown in the dashboard.
2. **Program Rhythms**: Click on the sequencer grid to toggle steps. Blue represents the Right Hand (notes >= C3), Emerald represents the Left Hand (notes < C3).
3. **Set Tempo/Signature**: Adjust the BPM, number of bars, and beats per bar using the sliders.
4. **Practice**: Press Play and try to hit your MIDI keys in time with the metronome and sequencer.
5. **Analyze**: Watch the visualizer to see your hit accuracy. The center line is perfect timing.
6. **Share**: Click the "Share" button to copy a link with your current rhythm configuration to the clipboard.

## 📄 License

MIT
