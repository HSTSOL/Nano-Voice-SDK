/**
 * Gemini Nano Voice Widget
 * A drop-in library for voice-activated local AI.
 */
(function() {
  const CONFIG = {
    triggerPhrase: 'login nano',
    accentColor: '#3b82f6',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    textColor: '#1f2937'
  };

  // --- CSS Injection ---
  const styles = `
    #nano-voice-widget {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      z-index: 999999;
    }
    .nano-fab {
      position: fixed;
      bottom: 24px;
      right: 24px;
      width: 56px;
      height: 56px;
      border-radius: 28px;
      background: ${CONFIG.accentColor};
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      transition: transform 0.2s, box-shadow 0.2s;
      border: none;
      outline: none;
      z-index: 1000000;
    }
    .nano-fab:hover {
      transform: scale(1.05);
      box-shadow: 0 6px 16px rgba(0,0,0,0.2);
    }
    .nano-fab svg {
      width: 24px;
      height: 24px;
    }
    .nano-modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.4);
      backdrop-filter: blur(8px);
      display: none;
      align-items: center;
      justify-content: center;
      z-index: 1000001;
    }
    .nano-modal {
      background: ${CONFIG.backgroundColor};
      width: 90%;
      max-width: 500px;
      border-radius: 24px;
      padding: 32px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.2);
      text-align: center;
      position: relative;
    }
    .nano-close {
      position: absolute;
      top: 16px;
      right: 16px;
      background: none;
      border: none;
      cursor: pointer;
      color: #6b7280;
    }
    .nano-status {
      font-size: 14px;
      font-weight: 500;
      color: ${CONFIG.accentColor};
      margin-bottom: 8px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .nano-transcript {
      font-size: 20px;
      font-weight: 600;
      color: ${CONFIG.textColor};
      margin-bottom: 24px;
      min-height: 1.5em;
    }
    .nano-response {
      font-size: 16px;
      color: #4b5563;
      line-height: 1.6;
      margin-top: 24px;
      text-align: left;
      max-height: 200px;
      overflow-y: auto;
      padding: 12px;
      background: rgba(0,0,0,0.03);
      border-radius: 12px;
    }
    .nano-waveform-container {
      height: 80px;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    canvas#nano-waveform {
      width: 100%;
      height: 100%;
    }
    .nano-listening-ring {
      position: absolute;
      bottom: 24px;
      right: 24px;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      border: 2px solid ${CONFIG.accentColor};
      animation: nano-pulse 2s infinite;
      pointer-events: none;
      display: none;
    }
    @keyframes nano-pulse {
      0% { transform: scale(1); opacity: 0.8; }
      100% { transform: scale(2); opacity: 0; }
    }
  `;

  const styleSheet = document.createElement("style");
  styleSheet.innerText = styles;
  document.head.appendChild(styleSheet);

  // --- DOM Elements ---
  const container = document.createElement('div');
  container.id = 'nano-voice-widget';
  container.innerHTML = `
    <button class="nano-fab" title="Voice Assistant">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
        <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
        <line x1="12" y1="19" x2="12" y2="23"></line>
        <line x1="8" y1="23" x2="16" y2="23"></line>
      </svg>
    </button>
    <div class="nano-listening-ring"></div>
    <div class="nano-modal-overlay">
      <div class="nano-modal">
        <button class="nano-close">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
        <div class="nano-status">Ready</div>
        <div class="nano-transcript">Say something...</div>
        <div class="nano-waveform-container">
          <canvas id="nano-waveform"></canvas>
        </div>
        <div class="nano-response" style="display: none;"></div>
      </div>
    </div>
  `;
  document.body.appendChild(container);

  const fab = container.querySelector('.nano-fab');
  const ring = container.querySelector('.nano-listening-ring');
  const overlay = container.querySelector('.nano-modal-overlay');
  const modal = container.querySelector('.nano-modal');
  const closeBtn = container.querySelector('.nano-close');
  const statusEl = container.querySelector('.nano-status');
  const transcriptEl = container.querySelector('.nano-transcript');
  const responseEl = container.querySelector('.nano-response');
  const canvas = container.querySelector('#nano-waveform');
  const ctx = canvas.getContext('2d');

  // --- State ---
  let isListening = false;
  let recognition = null;
  let audioContext = null;
  let analyser = null;
  let dataArray = null;
  let animationId = null;
  let aiSession = null;

  // --- Logic ---

  async function initAI() {
    if (!window.ai || !window.ai.languageModel) {
      console.warn("Gemini Nano (window.ai) not available. Please enable Chrome flags.");
      return false;
    }
    try {
      const capabilities = await window.ai.languageModel.capabilities();
      if (capabilities.available === 'no') return false;
      
      aiSession = await window.ai.languageModel.create({
        systemInstruction: "You are a helpful voice assistant. Keep responses brief and conversational."
      });
      return true;
    } catch (e) {
      console.error("AI Init failed", e);
      return false;
    }
  }

  function startWaveform() {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      const bufferLength = analyser.frequencyBinCount;
      dataArray = new Uint8Array(bufferLength);

      navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
        const source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser);
        draw();
      });
    } else if (audioContext.state === 'suspended') {
      audioContext.resume();
    }
  }

  function draw() {
    animationId = requestAnimationFrame(draw);
    analyser.getByteFrequencyData(dataArray);

    const width = canvas.width = canvas.offsetWidth;
    const height = canvas.height = canvas.offsetHeight;
    ctx.clearRect(0, 0, width, height);

    const barWidth = (width / dataArray.length) * 2.5;
    let barHeight;
    let x = 0;

    for (let i = 0; i < dataArray.length; i++) {
      barHeight = (dataArray[i] / 255) * height;
      ctx.fillStyle = CONFIG.accentColor;
      ctx.fillRect(x, height - barHeight, barWidth, barHeight);
      x += barWidth + 1;
    }
  }

  function initSpeech() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const currentText = (finalTranscript || interimTranscript).toLowerCase();
      
      if (!isListening) {
        if (currentText.includes(CONFIG.triggerPhrase)) {
          openWidget();
        }
      } else {
        transcriptEl.innerText = finalTranscript || interimTranscript;
        if (event.results[event.results.length - 1].isFinal) {
          handleQuery(finalTranscript);
        }
      }
    };

    recognition.onend = () => {
      if (isListening || !isListening) recognition.start(); // Keep it always listening for trigger
    };

    recognition.start();
  }

  async function handleQuery(query) {
    if (!query.trim()) return;
    statusEl.innerText = "Thinking...";
    responseEl.style.display = 'block';
    responseEl.innerText = "Gemini is processing...";

    if (!aiSession) {
      const ok = await initAI();
      if (!ok) {
        responseEl.innerText = "Error: Gemini Nano not available. Check chrome://flags/#optimization-guide-on-device-model";
        statusEl.innerText = "Error";
        return;
      }
    }

    try {
      const response = await aiSession.prompt(query);
      responseEl.innerText = response;
      statusEl.innerText = "Listening";
    } catch (e) {
      responseEl.innerText = "Error processing request: " + e.message;
      statusEl.innerText = "Error";
    }
  }

  function openWidget() {
    isListening = true;
    overlay.style.display = 'flex';
    ring.style.display = 'none';
    statusEl.innerText = "Listening";
    transcriptEl.innerText = "How can I help?";
    responseEl.style.display = 'none';
    startWaveform();
  }

  function closeWidget() {
    isListening = false;
    overlay.style.display = 'none';
    statusEl.innerText = "Ready";
    if (audioContext) audioContext.suspend();
  }

  // --- Events ---
  fab.addEventListener('click', async () => {
    try {
      // Explicitly request microphone permission on click
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // If permission is granted, we can proceed
      if (!recognition) {
        initSpeech();
      }
      
      openWidget();
    } catch (err) {
      console.error("Microphone permission denied or error:", err);
      alert("Please allow microphone access to use voice features.");
    }
  });

  closeBtn.addEventListener('click', closeWidget);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeWidget();
  });

  // Pre-warm AI
  initAI(); 

  console.log("Gemini Nano Voice Widget Initialized. Click the mic to start.");
})();
