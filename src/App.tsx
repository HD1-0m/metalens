/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCcw, Camera, ShieldAlert } from 'lucide-react';
import TechHeader from './components/TechHeader';
import DropZone from './components/DropZone';
import MetadataGrid from './components/MetadataGrid';
import { extractMetadata } from './lib/exif';
import { ExifData } from './types';

export default function App() {
  const [data, setData] = useState<ExifData | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (file: File) => {
    setIsProcessing(true);
    setError(null);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);

    try {
      const metadata = await extractMetadata(file);
      setData(metadata);
    } catch (err) {
      console.error(err);
      setError("Failed to process image headers. The file may be corrupt or encrypted.");
      setData(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setData(null);
    setImagePreview(null);
    setError(null);
  };

  return (
    <div className="min-h-screen technical-grid py-12 px-4 md:px-8">
      <div className="max-w-6xl mx-auto">
        <TechHeader />

        <main className="space-y-12">
          {!data && !isProcessing && !error && (
            <DropZone onFileSelect={handleFileSelect} />
          )}

          {isProcessing && (
            <div className="flex flex-col items-center justify-center py-24 space-y-4">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <RefreshCcw className="text-accent" size={48} />
              </motion.div>
              <p className="font-mono text-xs uppercase tracking-[0.4em] text-ink/40">Analysing Bitstream...</p>
            </div>
          )}

          {error && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              className="max-w-2xl mx-auto p-12 bg-white/50 border border-red-500/20 rounded-xl text-center space-y-6"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-500/10 text-red-500">
                <ShieldAlert size={24} />
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-medium">Capture Error</h2>
                <p className="text-ink/60 text-sm">{error}</p>
              </div>

              {(error.includes('fell through') || error.includes('non-JSON') || error.includes('Cookie') || error.includes('cookie') || error.includes('Server returned error')) && (
                <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg text-left text-sm space-y-2">
                  <p className="font-semibold text-amber-800">Iframe Cookie Restriction Detected</p>
                  <p className="text-ink/70 leading-relaxed">
                    Local security policies or browser privacy configurations (like blocking third-party cookies) are preventing the preview iframe from communicating with the ExifTool server.
                  </p>
                  <p className="text-ink/80 font-medium">
                    💡 Solution: Click the <strong className="text-amber-950">"Open in New Tab" ↗</strong> button at the top-right of the AI Studio preview window. Running the app directly in its own tab bypasses iframe restrictions instantly.
                  </p>
                </div>
              )}

              <button 
                onClick={reset}
                className="px-6 py-2 bg-ink text-bg text-sm font-mono uppercase tracking-widest hover:opacity-90 transition-opacity"
              >
                Restore Session
              </button>
            </motion.div>
          )}

          <AnimatePresence>
            {data && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-12"
              >
                {/* Side Panel: Preview & Quick Stats */}
                <div className="lg:col-span-1 space-y-8">
                  <div className="sticky top-8 space-y-8">
                    <div className="aspect-square bg-white p-2 border border-ink/10 rounded-xl shadow-sm rotate-1">
                      <div className="w-full h-full bg-bg/50 rounded-lg overflow-hidden flex items-center justify-center border border-ink/5">
                        {imagePreview ? (
                          <img 
                            src={imagePreview} 
                            alt="Capture Preview" 
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Camera className="text-ink/10" size={64} />
                        )}
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-ink/30">Primary Device</label>
                        <p className="text-2xl font-medium tracking-tight">
                          {data.make} {data.model || 'Unknown Source'}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-ink/30">Capture Date</label>
                          <p className="text-sm font-mono">{data.dateTime || 'N/A'}</p>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-ink/30">ISO</label>
                          <p className="text-sm font-mono">{data.iso || 'N/A'}</p>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-ink/30">Exposure</label>
                          <p className="text-sm font-mono">{data.exposureTime || 'N/A'}</p>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-ink/30">Aperture</label>
                          <p className="text-sm font-mono">{data.fNumber || 'N/A'}</p>
                        </div>
                      </div>

                      <button 
                        onClick={reset}
                        className="w-full py-4 border border-ink flex items-center justify-center gap-3 hover:bg-ink hover:text-bg transition-colors duration-300 text-xs font-mono uppercase tracking-[0.3em]"
                      >
                        <RefreshCcw size={14} />
                        New Analysis
                      </button>
                    </div>
                  </div>
                </div>

                {/* Main Content: Full Metadata Grid */}
                <div className="lg:col-span-2">
                  <MetadataGrid items={data.items} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="mt-24 pt-8 border-t border-ink/10 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-mono uppercase tracking-widest text-ink/30">
          <p>© 2026 MetaLens Precision Extraction</p>
          <div className="flex gap-8">
            <span className="flex items-center gap-2 italic">Ref. {Math.random().toString(16).slice(2, 10).toUpperCase()}</span>
            <span>Encryption [None]</span>
            <span>Access level [Public]</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
