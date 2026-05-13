import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Code2, 
  Rocket, 
  Copy, 
  ExternalLink, 
  Check, 
  AlertCircle, 
  Loader2, 
  Eye, 
  Type
} from 'lucide-react';

export default function App() {
  const [code, setCode] = useState('<!DOCTYPE html>\n<html>\n<head>\n  <style>\n    body {\n      background: #0f172a;\n      color: #10b981;\n      font-family: system-ui;\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      justify-content: center;\n      height: 100vh;\n      margin: 0;\n    }\n    h1 { border: 2px solid #10b981; padding: 1rem; }\n  </style>\n</head>\n<body>\n  <h1>Hello HostIt!</h1>\n  <p>Start editing to see changes live.</p>\n</body>\n</html>');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ slug: string; url: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);
  const [isSecure, setIsSecure] = useState(true);

  // Auto-refresh preview on code change with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setPreviewKey(prev => prev + 1);
    }, 500);
    return () => clearTimeout(timer);
  }, [code]);

  const handleCreate = async () => {
    if (!name.trim()) {
      setError('Please enter a page name');
      return;
    }
    if (!code.trim()) {
      setError('Please enter some HTML code');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, code }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create page');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!result) return;
    const fullUrl = `${window.location.origin}${result.url}`;
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Rocket className="w-6 h-6 text-zinc-950" />
            </div>
            <div>
              <h1 className="font-bold text-xl tracking-tight">HostIt</h1>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Instant Hosting</p>
            </div>
          </div>

          <div className="flex items-center gap-4 flex-1 max-w-2xl px-8">
            <div className="relative flex-1 group">
              <Type className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-emerald-500 transition-colors" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="page-slug"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-md py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all font-mono"
              />
            </div>
            
            <div className="flex items-center gap-2 bg-zinc-800/50 px-3 py-2 rounded-md border border-zinc-700/50">
              <div className={`w-2 h-2 rounded-full ${isSecure ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-600'}`} />
              <span className="text-[10px] uppercase font-bold tracking-tighter text-zinc-400">Secure Storage</span>
            </div>

            <button
              onClick={handleCreate}
              disabled={loading}
              className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-zinc-950 font-bold px-6 py-2 rounded-md flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/10 active:scale-95"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Rocket className="w-4 h-4" />
              )}
              Create Link
            </button>
          </div>

          <div className="flex items-center gap-4">
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noreferrer"
              className="text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <Code2 className="w-5 h-5" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto p-4 lg:h-[calc(100vh-4rem)]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-full">
          {/* Editor Section */}
          <div className="flex flex-col gap-2 h-[500px] lg:h-full">
            <div className="flex items-center justify-between px-2 py-1">
              <div className="flex items-center gap-2 text-zinc-400">
                <Code2 className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-bold uppercase tracking-wider">HTML Editor</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-red-500/50"></div>
                <div className="w-2 h-2 rounded-full bg-yellow-500/50"></div>
                <div className="w-2 h-2 rounded-full bg-green-500/50"></div>
              </div>
            </div>
            <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl relative group">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                className="w-full h-full bg-zinc-900 text-zinc-300 p-6 font-mono text-sm resize-none focus:outline-none selection:bg-emerald-500/40"
                placeholder="Write your HTML here..."
              />
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="bg-zinc-800 px-3 py-1 rounded text-[10px] font-bold text-zinc-500 uppercase">index.html</div>
              </div>
            </div>
          </div>

          {/* Preview Section */}
          <div className="flex flex-col gap-2 h-[500px] lg:h-full">
            <div className="flex items-center justify-between px-2 py-1">
              <div className="flex items-center gap-2 text-zinc-400">
                <Eye className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-bold uppercase tracking-wider">Live Preview</span>
              </div>
            </div>
            <div className="flex-1 bg-white rounded-xl overflow-hidden shadow-2xl border border-zinc-800">
              <iframe
                key={previewKey}
                title="preview"
                srcDoc={code}
                className="w-full h-full border-none bg-white"
                sandbox="allow-scripts"
              />
            </div>
          </div>
        </div>
      </main>

      {/* Result Modal / Overlay */}
      <AnimatePresence>
        {(result || error) && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-2xl max-w-md w-full relative"
            >
              {result ? (
                <div className="flex flex-col items-center text-center gap-6">
                  <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center">
                    <Check className="w-8 h-8 text-emerald-500" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold mb-2">Page Deployed!</h2>
                    <p className="text-zinc-400 text-sm">Your HTML is now live and accessible at the URL below.</p>
                  </div>
                  
                  <div className="w-full space-y-2">
                    <label className="text-[10px] font-bold uppercase text-zinc-500 block text-left">Generated Link</label>
                    <div className="flex gap-2">
                      <div className="flex-1 bg-zinc-800 p-3 rounded-lg border border-zinc-700 text-sm font-mono truncate text-emerald-400">
                        {window.location.origin}{result.url}
                      </div>
                      <button 
                        onClick={copyToClipboard}
                        className="p-3 bg-zinc-800 hover:bg-zinc-700 rounded-lg border border-zinc-700 transition-colors"
                      >
                        {copied ? <Check className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-3 w-full">
                    <button 
                      onClick={() => setResult(null)}
                      className="flex-1 p-3 bg-zinc-800 hover:bg-zinc-700 rounded-lg font-bold text-sm transition-colors"
                    >
                      Close
                    </button>
                    <a 
                      href={result.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 p-3 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20"
                    >
                      Visit Page <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center gap-6">
                  <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center">
                    <AlertCircle className="w-8 h-8 text-red-500" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold mb-2">Oops!</h2>
                    <p className="text-zinc-400 text-sm">{error}</p>
                  </div>
                  <button 
                    onClick={() => setError(null)}
                    className="w-full p-3 bg-zinc-800 hover:bg-zinc-700 rounded-lg font-bold text-sm transition-colors"
                  >
                    Got it
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Info */}
      <footer className="fixed bottom-4 left-1/2 -translate-x-1/2 pointer-events-none opacity-20 hover:opacity-100 transition-opacity hidden lg:block">
        <p className="text-[10px] font-mono text-zinc-500 text-center">
          HOSTIT • v1.2.0 • BACKEND PROTECTED STORAGE • POWERED BY GOOGLE AI STUDIO
        </p>
      </footer>
    </div>
  );
}
