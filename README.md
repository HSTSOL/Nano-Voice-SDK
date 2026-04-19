# Gemini Nano Voice Widget Library

A drop-in JavaScript library that adds a voice-activated AI assistant to any webpage. Powered by **Gemini Nano**, Chrome's built-in local AI.

## Features

- **Floating Action Button (FAB):** A sleek button in the bottom-right corner for quick access.
- **Voice Trigger:** Responds to "Login Nano" (or your custom phrase) to activate hands-free.
- **Local AI:** Uses `window.ai` for private, fast, and offline-capable processing.
- **Visual Feedback:** Real-time waveform visualization during voice input.
- **Zero Dependencies:** Pure JavaScript, no external libraries required (except for Chrome's built-in APIs).

## Prerequisites

This widget relies on experimental Chrome features. To use it, you must:

1. Use **Chrome Canary** or **Chrome Dev**.
2. Enable the following flags in `chrome://flags`:
   - `#optimization-guide-on-device-model`: Set to `Enabled BypassPrefRequirement`.
   - `#prompt-api-for-gemini-nano`: Set to `Enabled`.
3. Relaunch Chrome and wait for the model to download (check `chrome://components` for "Optimization Guide On Device Model").

## Installation

Add the script to your HTML file:

```html
<script src="path/to/nano-voice.js"></script>
```

## Configuration

You can customize the widget by editing the `CONFIG` object at the top of `nano-voice.js`:

```javascript
const CONFIG = {
  triggerPhrase: 'login nano', // The phrase that activates the widget
  accentColor: '#3b82f6',      // Theme color for FAB and waveform
  backgroundColor: 'rgba(255, 255, 255, 0.95)',
  textColor: '#1f2937'
};
```

## How it Works

1. **Web Speech API:** Used for continuous background listening for the trigger phrase.
2. **Web Audio API:** Captures microphone input for the real-time waveform visualization.
3. **Gemini Nano (`window.ai`):** Processes user queries locally on the device.

## Security & Privacy

Since Gemini Nano runs locally, user voice data and AI prompts never leave the device. This makes the widget ideal for privacy-conscious applications.

---

*Note: This is an experimental library based on the early Prompt API in Chrome. API signatures may change as the specification evolves.*
