/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Mic, Zap, Cpu, Code, Download, ChevronRight, Copy, Check, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [copied, setCopied] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const codeSteps = {
    base: `// 1. THE CORE: Gemini Nano Initialization
async function initAI() {
  if (!window.ai) return console.error("Nano not found");
  const session = await window.ai.languageModel.create();
  const response = await session.prompt("Hi, who are you?");
  console.log(response);
}`,
    voice: `// 2. THE VOICE: Permissions and activation
fab.onclick = async () => {
  try {
    // Request permissions only on click
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    initSpeech(); // Start recognition
    openWidget(); // Open interface
  } catch (err) {
    alert("Permission denied");
  }
};`,
    widget: `// 3. THE BUTTON: UI and Floating Action Button
const fab = document.createElement('button');
fab.innerHTML = '<svg>...</svg>';
fab.className = 'nano-fab';
document.body.appendChild(fab);

fab.onclick = () => openModal();`
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#1a1a1a] font-sans selection:bg-blue-100">
      {/* Header / Hero */}
      <nav className="border-b border-gray-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tighter">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 fill-white" />
            </div>
            NANO VOICE <span className="text-blue-600">SDK</span>
          </div>
          <a 
            href="/nano-voice.js" 
            download 
            className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-full text-sm font-bold hover:bg-blue-600 transition-all shadow-lg shadow-black/5"
          >
            <Download className="w-4 h-4" />
            DOWNLOAD .JS
          </a>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-20">
        <header className="max-w-3xl mb-20">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-6xl md:text-8xl font-bold tracking-tight mb-8 leading-[0.85] text-black"
          >
            Bring AI <br />
            <span className="text-blue-600 italic">to your App.</span>
          </motion.h1>
          <p className="text-xl text-gray-600 leading-relaxed">
            Technical documentation to integrate Gemini Nano with voice activation. 
            Follow the three fundamental steps to build your custom widget.
          </p>
        </header>

        {/* The 3 Steps */}
        <div className="grid gap-32">
          
          {/* Step 1 */}
          <section id="step-1" className="grid lg:grid-cols-2 gap-12 items-start">
            <div className="sticky top-32">
              <div className="text-blue-600 font-mono mb-4 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full border border-blue-600 flex items-center justify-center text-sm">01</span>
                THE CORE
              </div>
              <h2 className="text-4xl font-bold mb-6 text-black">The Base: Gemini Nano</h2>
              <p className="text-gray-600 mb-8 leading-relaxed">
                The first step is accessing the local model. We use Chrome's <code>window.ai</code> API to create a natural language session that runs entirely on the user's GPU.
              </p>
              <ul className="space-y-4 text-sm text-gray-500">
                <li className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-blue-600" /> Zero network latency</li>
                <li className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-blue-600" /> Total data privacy</li>
                <li className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-blue-600" /> Free (no token costs)</li>
              </ul>
            </div>
            <div className="relative group">
              <div className="absolute -inset-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-10 group-hover:opacity-20 transition duration-1000"></div>
              <div className="relative bg-[#111] border border-gray-200 rounded-xl overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between px-4 py-2 bg-white/5 border-b border-white/10">
                  <span className="text-xs font-mono text-gray-400">ai-core.js</span>
                  <button onClick={() => copyToClipboard(codeSteps.base, 'base')} className="text-gray-400 hover:text-white">
                    {copied === 'base' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
                <pre className="p-6 font-mono text-sm text-blue-300 overflow-x-auto">
                  <code>{codeSteps.base}</code>
                </pre>
              </div>
            </div>
          </section>

          {/* Step 2 */}
          <section id="step-2" className="grid lg:grid-cols-2 gap-12 items-start">
            <div className="lg:order-2 sticky top-32">
              <div className="text-purple-600 font-mono mb-4 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full border border-purple-600 flex items-center justify-center text-sm">02</span>
                THE INTERACTION
              </div>
              <h2 className="text-4xl font-bold mb-6 text-black">Adding Voice</h2>
              <p className="text-gray-600 mb-8 leading-relaxed">
                Make AI accessible hands-free. By integrating the <strong>Web Speech API</strong>, the browser listens for a specific "trigger phrase" to activate the widget.
              </p>
              <div className="bg-purple-50 border border-purple-100 p-4 rounded-xl mb-8">
                <p className="text-purple-700 text-sm">
                  <strong>Tip:</strong> Use <code>interimResults: true</code> to show the user what they are saying in real-time before sending the question to AI.
                </p>
              </div>
            </div>
            <div className="relative group lg:order-1">
              <div className="absolute -inset-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur opacity-10 group-hover:opacity-20 transition duration-1000"></div>
              <div className="relative bg-[#111] border border-gray-200 rounded-xl overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between px-4 py-2 bg-white/5 border-b border-white/10">
                  <span className="text-xs font-mono text-gray-400">voice-engine.js</span>
                  <button onClick={() => copyToClipboard(codeSteps.voice, 'voice')} className="text-gray-400 hover:text-white">
                    {copied === 'voice' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
                <pre className="p-6 font-mono text-sm text-purple-300 overflow-x-auto">
                  <code>{codeSteps.voice}</code>
                </pre>
              </div>
            </div>
          </section>

          {/* Step 3 */}
          <section id="step-3" className="grid lg:grid-cols-2 gap-12 items-start">
            <div className="sticky top-32">
              <div className="text-green-600 font-mono mb-4 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full border border-green-600 flex items-center justify-center text-sm">03</span>
                THE INTERFACE
              </div>
              <h2 className="text-4xl font-bold mb-6 text-black">The Final Widget</h2>
              <p className="text-gray-600 mb-8 leading-relaxed">
                Finally, we encapsulate everything into a discrete UI component. A <strong>Floating Action Button (FAB)</strong> that injects the necessary markup into the DOM without interfering with the site's layout.
              </p>
              <div className="flex gap-4">
                <div className="flex-1 p-4 bg-white border border-gray-200 rounded-xl shadow-sm">
                  <div className="text-xs text-gray-500 mb-1 uppercase">Z-Index</div>
                  <div className="font-mono text-lg text-black">999999</div>
                </div>
                <div className="flex-1 p-4 bg-white border border-gray-200 rounded-xl shadow-sm">
                  <div className="text-xs text-gray-500 mb-1 uppercase">Position</div>
                  <div className="font-mono text-lg text-black">Fixed</div>
                </div>
              </div>
            </div>
            <div className="relative group">
              <div className="absolute -inset-2 bg-gradient-to-r from-green-600 to-blue-600 rounded-2xl blur opacity-10 group-hover:opacity-20 transition duration-1000"></div>
              <div className="relative bg-[#111] border border-gray-200 rounded-xl overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between px-4 py-2 bg-white/5 border-b border-white/10">
                  <span className="text-xs font-mono text-gray-400">widget-ui.js</span>
                  <button onClick={() => copyToClipboard(codeSteps.widget, 'widget')} className="text-gray-400 hover:text-white">
                    {copied === 'widget' ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
                <pre className="p-6 font-mono text-sm text-green-300 overflow-x-auto">
                  <code>{codeSteps.widget}</code>
                </pre>
              </div>
            </div>
          </section>

        </div>

        {/* Quick Guide / Flags */}
        <section className="mt-40 p-12 bg-blue-600 rounded-3xl relative overflow-hidden shadow-xl shadow-blue-200">
          <div className="absolute top-0 right-0 p-12 opacity-10">
            <Terminal className="w-64 h-64 text-white" />
          </div>
          <div className="relative z-10 max-w-2xl">
            <h2 className="text-4xl font-bold mb-6 text-white">Browser Configuration</h2>
            <p className="text-blue-50 mb-8 text-lg">
              To test these scripts locally, you must enable Chrome's experimental APIs.
            </p>
            <div className="space-y-4">
              <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/20 font-mono text-sm text-white">
                chrome://flags/#optimization-guide-on-device-model
              </div>
              <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/20 font-mono text-sm text-white">
                chrome://flags/#prompt-api-for-gemini-nano
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-200 py-12 text-center text-gray-500 text-sm bg-white">
        &copy; HSTSOL.COM | Developed for the Web of the future.
      </footer>
    </div>
  );
}


