import React, { useState } from 'react';
import { Upload, AlertTriangle, MessageSquare, FileText, CheckCircle, Shield, ArrowRight, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

interface Risk {
  clause: string;
  risk_level: 'High' | 'Medium' | 'Low';
  explanation: string;
  recommendation: string;
}

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{ analysis: Risk[], summary: string, safety_score: number } | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'bot', text: string }[]>([]);
  const [chatLoading, setChatLoading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      
      const formData = new FormData();
      formData.append('file', selectedFile);

      setLoading(true);
      try {
        const res = await axios.post(`${API_BASE}/upload`, formData);
        setResults(res.data);
      } catch (err) {
        alert('Upload failed. Please ensure the backend is running and the file is a valid PDF.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleDownload = async () => {
    try {
      const response = await axios.get(`${API_BASE}/download`, {
        responseType: 'blob',
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'Legal_Audit_Report.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to generate report. Please ensure you have uploaded a contract first.');
    }
  };

  const handleChat = async () => {
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatLoading(true);

    try {
      const res = await axios.post(`${API_BASE}/chat`, { question: userMsg });
      setChatHistory(prev => [...prev, { role: 'bot', text: res.data.response }]);
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'bot', text: 'Error getting response from legal AI.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 p-8 font-sans">
      {/* Header */}
      <nav className="max-w-7xl mx-auto flex justify-between items-center mb-12">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-600 rounded-lg">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">Legal<span className="text-indigo-500">Doc</span> AI</span>
        </div>
        <div className="flex gap-4">
          <button className="text-sm font-medium hover:text-indigo-400 transition-colors">Documentation</button>
          <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-full text-sm font-semibold transition-all shadow-lg shadow-indigo-500/20">
            Sign In
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column - Control & Summary */}
        <div className="lg:col-span-4 space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass p-6 rounded-2xl shadow-xl"
          >
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5 text-indigo-400" />
              Upload Contract
            </h2>
            <div className="border-2 border-dashed border-slate-700 hover:border-indigo-500/50 transition-colors rounded-xl p-8 text-center relative">
              <input 
                type="file" 
                accept=".pdf" 
                onChange={handleFileUpload} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <Upload className="w-10 h-10 text-slate-500 mx-auto mb-4" />
              <p className="text-sm text-slate-400">
                {file ? file.name : "Click or drag & drop PDF contract"}
              </p>
              <p className="text-xs text-slate-500 mt-2">Max file size: 10MB</p>
            </div>
            {loading && (
              <div className="mt-4 flex items-center justify-center gap-2 text-indigo-400">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-xs font-semibold uppercase tracking-wider">Analyzing Intelligence...</span>
              </div>
            )}
          </motion.div>

          <AnimatePresence>
            {results && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass p-6 rounded-2xl shadow-xl space-y-6"
              >
                <div className="text-center py-4">
                  <div className="relative inline-flex items-center justify-center p-4 border-4 border-indigo-500/30 rounded-full mb-4">
                    <span className="text-4xl font-black text-indigo-400">{results.safety_score}%</span>
                  </div>
                  <p className="text-sm font-bold uppercase tracking-widest text-slate-500">Contract Safety Score</p>
                </div>

                <div className="space-y-4">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-400" />
                    Executive Summary
                  </h2>
                  <div className="bg-slate-800/50 p-4 rounded-xl text-sm leading-relaxed text-slate-300">
                    {results.summary}
                  </div>
                </div>

                <button 
                  onClick={handleDownload}
                  className="w-full py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2"
                >
                  <Upload className="w-4 h-4 rotate-180" />
                  Download Audit Report
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column - Analysis & Chat */}
        <div className="lg:col-span-8 space-y-6">
          {!results ? (
            <div className="h-[600px] glass rounded-3xl flex flex-col items-center justify-center text-center p-12">
              <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center mb-6">
                <Shield className="w-10 h-10 text-indigo-500" />
              </div>
              <h1 className="text-3xl font-bold mb-4 gradient-text">Advanced Legal Intelligence</h1>
              <p className="text-slate-400 max-w-md mb-8">
                Upload your legal documents to perform real-time risk assessment, clause classification, and interactive Q&A.
              </p>
              <div className="grid grid-cols-3 gap-4 w-full max-w-lg">
                <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
                  <AlertTriangle className="w-5 h-5 text-amber-500 mb-2" />
                  <p className="text-xs font-bold uppercase text-slate-500">Risk Audit</p>
                </div>
                <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
                  <CheckCircle className="w-5 h-5 text-emerald-500 mb-2" />
                  <p className="text-xs font-bold uppercase text-slate-500">Compliance</p>
                </div>
                <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
                  <MessageSquare className="w-5 h-5 text-indigo-500 mb-2" />
                  <p className="text-xs font-bold uppercase text-slate-500">Legal AI</p>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Risk Audit Panel */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass rounded-2xl p-6 overflow-hidden"
              >
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold">Clause & Risk Analysis</h2>
                  <div className="flex gap-2">
                    <span className="px-3 py-1 bg-red-500/20 text-red-400 text-xs font-bold rounded-full border border-red-500/20">High Risk</span>
                    <span className="px-3 py-1 bg-amber-500/20 text-amber-400 text-xs font-bold rounded-full border border-amber-500/20">Medium Risk</span>
                  </div>
                </div>
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {results.analysis.map((risk, idx) => (
                    <motion.div 
                      key={idx}
                      whileHover={{ x: 4 }}
                      className="p-4 bg-slate-800/40 rounded-xl border-l-4 border-l-indigo-500 border border-slate-700/30"
                      style={{ borderLeftColor: risk.risk_level === 'High' ? '#ef4444' : risk.risk_level === 'Medium' ? '#f59e0b' : '#10b981' }}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-indigo-300">{risk.clause}</h3>
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                          risk.risk_level === 'High' ? 'bg-red-500 text-white' : 
                          risk.risk_level === 'Medium' ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white'
                        }`}>
                          {risk.risk_level}
                        </span>
                      </div>
                      <p className="text-sm text-slate-300 mb-3">{risk.explanation}</p>
                      <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 bg-emerald-500/10 p-2 rounded-lg">
                        <ArrowRight className="w-3 h-3" />
                        <span>Recommended: {risk.recommendation}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Chat Panel */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-2xl flex flex-col h-[400px]"
              >
                <div className="p-4 border-b border-slate-700/50 flex items-center gap-2">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="font-bold text-sm">Contract Assistant</span>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                  {chatHistory.length === 0 && (
                    <p className="text-center text-slate-500 text-sm mt-8">Ask questions like "Is there an NDA?" or "Explain the termination clause."</p>
                  )}
                  {chatHistory.map((chat, idx) => (
                    <div key={idx} className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                        chat.role === 'user' ? 'bg-indigo-600 font-medium' : 'bg-slate-800 border border-slate-700'
                      }`}>
                        {chat.text}
                      </div>
                    </div>
                  ))}
                  {chatLoading && (
                    <div className="flex justify-start">
                      <div className="bg-slate-800 border border-slate-700 p-3 rounded-2xl animate-pulse">
                        <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-4 bg-slate-900/50 border-t border-slate-700/50">
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleChat()}
                      placeholder="Ask the AI about the contract..."
                      className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    />
                    <button 
                      onClick={handleChat}
                      className="p-2 bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors"
                    >
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </div>
      </main>
      
      <footer className="max-w-7xl mx-auto mt-20 pt-8 border-t border-slate-800 text-center text-slate-500 text-sm">
        &copy; 2026 LegalDoc AI. Powering modern legal teams with GenAI.
      </footer>
    </div>
  );
}

export default App;
