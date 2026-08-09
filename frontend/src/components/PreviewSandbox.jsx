import React, { useState } from 'react';
import { X, Monitor, Tablet, Smartphone, RotateCcw } from 'lucide-react';
import { generateSandboxDoc } from '../utils/codeExtractor';

export default function PreviewSandbox({ code, language = 'html', onClose }) {
  const [deviceSize, setDeviceSize] = useState('100%'); // '100%' | '768px' | '375px'
  const [reloadKey, setReloadKey] = useState(0);

  const sandboxDoc = generateSandboxDoc(code, language);

  return (
    <div className="fixed inset-0 bg-[#090D16]/80 backdrop-blur-md z-50 flex items-center justify-center p-4 md:p-6 animate-in fade-in duration-200">
      <div className="w-full h-full max-w-6xl max-h-[90vh] bg-[#111827] border border-[#334155] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Top Control Header */}
        <div className="bg-[#1E293B] px-5 py-3 border-b border-[#334155] flex items-center justify-between z-10 select-none">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-rose-500/80" />
            <div className="w-3 h-3 rounded-full bg-amber-500/80" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
            <span className="font-mono text-xs text-[#F8FAFC] font-semibold ml-2">
              Code Preview ({language.toUpperCase()})
            </span>
          </div>

          {/* Device Size Toggles */}
          <div className="flex items-center gap-1.5 bg-[#090D16] p-1 rounded-xl border border-[#334155]">
            <button
              onClick={() => setDeviceSize('100%')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                deviceSize === '100%' ? 'bg-[#6366F1] text-white shadow-md' : 'text-[#CBD5E1] hover:text-white'
              }`}
              title="Desktop View (100%)"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Desktop</span>
            </button>

            <button
              onClick={() => setDeviceSize('768px')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                deviceSize === '768px' ? 'bg-[#6366F1] text-white shadow-md' : 'text-[#CBD5E1] hover:text-white'
              }`}
              title="Tablet View (768px)"
            >
              <Tablet className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tablet</span>
            </button>

            <button
              onClick={() => setDeviceSize('375px')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                deviceSize === '375px' ? 'bg-[#6366F1] text-white shadow-md' : 'text-[#CBD5E1] hover:text-white'
              }`}
              title="Mobile View (375px)"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Mobile</span>
            </button>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setReloadKey(prev => prev + 1)}
              className="p-1.5 rounded-lg hover:bg-[#334155] text-[#CBD5E1] hover:text-white transition-colors"
              title="Reload Sandbox"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-rose-500/20 text-[#CBD5E1] hover:text-rose-400 transition-colors"
              title="Close Preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sandbox Canvas Container */}
        <div className="flex-1 bg-[#090D16] flex items-center justify-center p-4 overflow-auto">
          <div
            style={{ width: deviceSize }}
            className="h-full bg-white rounded-xl shadow-2xl overflow-hidden transition-all duration-300 border border-[#334155]/40"
          >
            <iframe
              key={reloadKey}
              title="Pramiti Code Preview Sandbox"
              srcDoc={sandboxDoc}
              sandbox="allow-scripts"
              className="w-full h-full border-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
