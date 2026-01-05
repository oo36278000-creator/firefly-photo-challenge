import React, { useState } from 'react';
import Controls from './components/Controls';
import RealtimePreview from './components/RealtimePreview';
import ResultModal from './components/ResultModal';
import { SimulationSettings, MOON_PHASE_LABELS } from './types';
import { analyzeAndGeneratePhoto } from './services/geminiService';
import { Camera, Settings2, BookOpen, X, Trophy, AlertTriangle } from 'lucide-react';

const App: React.FC = () => {
  const [settings, setSettings] = useState<SimulationSettings>({
    aperture: 2.8,
    iso: 1600,
    shutterSpeed: 15,
    moonPhase: 0
  });

  const [mode, setMode] = useState<'practice' | 'challenge'>('practice');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<{ imageUrl: string; feedback: string; score: number; suggestion: string } | null>(null);
  
  // Modals
  const [showWelcome, setShowWelcome] = useState(true);
  const [showChallengeIntro, setShowChallengeIntro] = useState(false);

  const handleShoot = async () => {
    setIsGenerating(true);
    try {
      const response = await analyzeAndGeneratePhoto(settings);
      setResult(response);
    } catch (error) {
      alert("拍攝失敗：" + (error instanceof Error ? error.message : "未知錯誤"));
    } finally {
      setIsGenerating(false);
    }
  };

  const startChallenge = () => {
    // 1. Close other modals
    setShowWelcome(false);
    
    // 2. Pick random moon phase (0, 0.25, 0.5, 0.75, 1)
    const phases = [0, 0.25, 0.5, 0.75, 1];
    const randomPhase = phases[Math.floor(Math.random() * phases.length)];
    
    // 3. Reset settings to default but apply random moon
    setSettings({
      aperture: 2.8,
      iso: 1600,
      shutterSpeed: 15,
      moonPhase: randomPhase
    });

    // 4. Set mode and show intro
    setMode('challenge');
    setShowChallengeIntro(true);
  };

  const exitChallenge = () => {
    setMode('practice');
    setResult(null);
  };

  return (
    <div className="h-screen flex flex-col bg-night-900 text-gray-100 overflow-hidden font-sans">
      
      {/* Header */}
      <header className={`h-14 border-b bg-black/40 backdrop-blur-lg flex items-center px-6 justify-between shrink-0 z-30 transition-colors duration-500
        ${mode === 'challenge' ? 'border-red-500/30' : 'border-white/10'}
      `}>
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-black font-bold transition-colors
            ${mode === 'challenge' ? 'bg-red-500 text-white' : 'bg-firefly-DEFAULT text-black'}
          `}>
            {mode === 'challenge' ? <Trophy size={18} /> : <Camera size={18} strokeWidth={3} />}
          </div>
          <h1 className="font-black text-lg tracking-tight uppercase">
            Firefly Lab 
            <span className={`font-medium text-xs ml-2 px-2 py-0.5 rounded
              ${mode === 'challenge' ? 'bg-red-500/20 text-red-200' : 'text-gray-500'}
            `}>
              {mode === 'challenge' ? '🔥 隨堂測驗中' : '螢火蟲攝影教室'}
            </span>
          </h1>
        </div>
        <div className="flex items-center gap-4">
           {mode === 'practice' && (
             <>
                <button 
                  onClick={() => setShowWelcome(true)}
                  className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-white transition-colors"
                >
                  <BookOpen size={14} />
                  教學指南
                </button>
                <button
                  onClick={startChallenge}
                  className="bg-white/10 hover:bg-white/20 border border-white/20 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-all"
                >
                  <Trophy size={14} className="text-yellow-400" />
                  開始挑戰
                </button>
             </>
           )}
           {mode === 'challenge' && (
             <button
                onClick={exitChallenge}
                className="bg-red-900/50 hover:bg-red-900 border border-red-500/30 text-red-200 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
              >
                退出挑戰
             </button>
           )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col md:flex-row p-4 gap-4 overflow-hidden relative z-0">
        
        {/* Viewport Area */}
        <section className="flex-1 flex flex-col gap-4 min-h-0">
          <div className="flex-1 relative bg-black rounded-2xl overflow-hidden ring-1 ring-white/10 shadow-2xl">
            <RealtimePreview settings={settings} />
            
            {/* Viewfinder Overlay */}
            <div className="absolute inset-0 pointer-events-none border-[1px] border-white/5 m-8 rounded-lg flex items-center justify-center opacity-50">
               <div className="w-8 h-8 border-t-2 border-l-2 border-white/50 absolute top-0 left-0" />
               <div className="w-8 h-8 border-t-2 border-r-2 border-white/50 absolute top-0 right-0" />
               <div className="w-8 h-8 border-b-2 border-l-2 border-white/50 absolute bottom-0 left-0" />
               <div className="w-8 h-8 border-b-2 border-r-2 border-white/50 absolute bottom-0 right-0" />
            </div>

            {/* Bottom HUD */}
            <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 to-transparent flex justify-around items-end font-mono text-sm text-firefly-DEFAULT/90 pointer-events-none">
              <div className="flex flex-col items-center">
                <span className="text-[10px] text-gray-500 mb-1 uppercase tracking-tighter">Aperture</span>
                <span className="bg-black/40 px-3 py-1 rounded border border-white/10">F{settings.aperture}</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[10px] text-gray-500 mb-1 uppercase tracking-tighter">Shutter</span>
                <span className="bg-black/40 px-3 py-1 rounded border border-white/10">{settings.shutterSpeed}"</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[10px] text-gray-500 mb-1 uppercase tracking-tighter">ISO</span>
                <span className="bg-black/40 px-3 py-1 rounded border border-white/10">{settings.iso}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Sidebar Controls */}
        <aside className="w-full md:w-[320px] shrink-0 flex flex-col gap-4 overflow-y-auto">
          <Controls 
            settings={settings} 
            setSettings={setSettings} 
            onShoot={handleShoot}
            isGenerating={isGenerating}
            isChallengeMode={mode === 'challenge'}
          />

          {mode === 'practice' ? (
            <div className="bg-blue-500/5 border border-blue-500/20 p-5 rounded-2xl">
              <h3 className="text-blue-300 font-bold text-sm flex items-center gap-2 mb-3">
                <Settings2 size={16} /> 練習目標
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                熟悉光圈、快門與 ISO 的關係。隨意調整月光亮度，觀察對照片的影響。
                <br/><br/>
                準備好後，點擊右上角的「開始挑戰」進行測驗！
              </p>
            </div>
          ) : (
            <div className="bg-red-500/10 border border-red-500/30 p-5 rounded-2xl animate-pulse">
              <h3 className="text-red-300 font-bold text-sm flex items-center gap-2 mb-3">
                <AlertTriangle size={16} /> 測驗規則
              </h3>
              <p className="text-xs text-red-200/70 leading-relaxed">
                1. 環境月光已鎖定，無法更改。
                <br/>
                2. 必須拍出 <span className="text-white font-bold">75分以上</span> 的照片才算通過。
                <br/>
                3. 注意：不同的月光需要完全不同的曝光組合！
              </p>
            </div>
          )}
        </aside>
      </main>

      {/* Result Modal */}
      {result && (
        <ResultModal 
          imageUrl={result.imageUrl} 
          feedback={result.feedback}
          score={result.score}
          suggestion={result.suggestion}
          onClose={() => setResult(null)} 
          isChallengeMode={mode === 'challenge'}
          onRetryChallenge={() => setResult(null)}
          onExitChallenge={exitChallenge}
        />
      )}

      {/* Welcome/Briefing Modal (Practice Mode) */}
      {showWelcome && mode === 'practice' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-night-800 rounded-2xl max-w-lg w-full p-8 border border-white/10 shadow-2xl relative">
              <button onClick={() => setShowWelcome(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
                <X size={24} />
              </button>
              
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-firefly-DEFAULT rounded-2xl flex items-center justify-center mx-auto mb-4 text-black shadow-[0_0_30px_rgba(230,255,0,0.3)]">
                  <Camera size={32} />
                </div>
                <h2 className="text-2xl font-bold text-white">歡迎來到螢火蟲攝影教室</h2>
                <p className="text-gray-400 text-sm mt-2">學習如何用「手動模式 (M模式)」捕捉微弱的螢光</p>
              </div>

              <div className="space-y-4 mb-8">
                 <div className="bg-white/5 p-4 rounded-xl flex gap-4 items-start">
                    <div className="bg-blue-500/20 p-2 rounded-lg text-blue-400 shrink-0"><Settings2 size={20}/></div>
                    <div>
                      <h3 className="font-bold text-white text-sm">光圈 (Aperture)</h3>
                      <p className="text-xs text-gray-400 mt-1">決定進光量。螢火蟲光很微弱，通常需要 <span className="text-blue-300">大光圈 (如 f/2.8)</span>。</p>
                    </div>
                 </div>
                 <div className="bg-white/5 p-4 rounded-xl flex gap-4 items-start">
                    <div className="bg-green-500/20 p-2 rounded-lg text-green-400 shrink-0"><Settings2 size={20}/></div>
                    <div>
                      <h3 className="font-bold text-white text-sm">快門 (Shutter)</h3>
                      <p className="text-xs text-gray-400 mt-1">決定光軌長度。想要拍出漂亮的長條光軌，需要 <span className="text-green-300">長曝光 (如 10秒以上)</span>。</p>
                    </div>
                 </div>
                 <div className="bg-white/5 p-4 rounded-xl flex gap-4 items-start">
                    <div className="bg-purple-500/20 p-2 rounded-lg text-purple-400 shrink-0"><Settings2 size={20}/></div>
                    <div>
                      <h3 className="font-bold text-white text-sm">感光度 (ISO)</h3>
                      <p className="text-xs text-gray-400 mt-1">增加對光的敏感度，但太高會有噪點。試著保持在 <span className="text-purple-300">800-1600 之間</span>。</p>
                    </div>
                 </div>
              </div>

              <button 
                onClick={() => setShowWelcome(false)}
                className="w-full py-4 bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-400 hover:to-cyan-300 text-white font-bold rounded-xl text-lg hover:scale-[1.02] transition-transform shadow-lg shadow-cyan-500/20"
              >
                開始練習 🚀
              </button>
           </div>
        </div>
      )}

      {/* Challenge Intro Modal */}
      {showChallengeIntro && mode === 'challenge' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl animate-in zoom-in-95 duration-300">
           <div className="bg-night-800 rounded-2xl max-w-md w-full p-8 border border-red-500/30 shadow-[0_0_50px_rgba(239,68,68,0.2)] text-center">
              <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500 border border-red-500/30">
                <AlertTriangle size={40} />
              </div>
              <h2 className="text-2xl font-black text-white mb-2 uppercase tracking-wide">隨堂測驗開始</h2>
              <div className="h-1 w-20 bg-red-500 mx-auto rounded-full mb-6"></div>
              
              <p className="text-gray-300 mb-6 leading-relaxed">
                系統已隨機指定了一個環境狀況：
                <br/>
                <span className="text-xl font-bold text-yellow-400 block mt-2 py-2">
                   {MOON_PHASE_LABELS[settings.moonPhase]}
                </span>
              </p>

              <div className="bg-white/5 p-4 rounded-xl text-left mb-8 text-sm text-gray-400 space-y-2">
                 <p>🔒 <span className="text-gray-200">環境已鎖定</span>，你無法改變月亮亮度。</p>
                 <p>🎯 目標：獲得 <span className="text-green-400 font-bold">75分</span> 以上的評價。</p>
                 <p>📸 請根據現場光線，調整 <span className="text-white">光圈、快門、ISO</span> 進行拍攝。</p>
              </div>

              <button 
                onClick={() => setShowChallengeIntro(false)}
                className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-lg hover:scale-[1.02] transition-transform shadow-lg shadow-red-500/20"
              >
                接受挑戰 🔥
              </button>
           </div>
        </div>
      )}

    </div>
  );
};

export default App;