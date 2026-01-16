import React, { useEffect, useState, useRef } from 'react';

function App() {
  const [history, setHistory] = useState([]);
  const [currentGuess, setCurrentGuess] = useState(null);
  const [gameStatus, setGameStatus] = useState('init'); // init, playing, won, error
  const [loading, setLoading] = useState(false);
  
  const workerRef = useRef(null);

  useEffect(() => {
    // Initialize Worker
    workerRef.current = new Worker(new URL('./workers/solver.worker.js', import.meta.url), { type: 'module' });

    workerRef.current.onmessage = (e) => {
      const { type, payload } = e.data;
      if (type === 'INIT_COMPLETE') {
        if (payload && payload.firstGuess) {
          setCurrentGuess(payload.firstGuess);
          setGameStatus('playing');
        }
        setLoading(false);
      } else if (type === 'GUESS_RESULT') {
        setLoading(false);
        if (payload) {
          setCurrentGuess(payload);
        } else {
          setGameStatus('error'); // Inconsistent feedback
        }
      }
    };

    // Start game immediately on mount
    startNewGame();

    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, []);

  const startNewGame = () => {
    setLoading(true);
    setHistory([]);
    setGameStatus('playing');
    setCurrentGuess(null);
    if (workerRef.current) {
      workerRef.current.postMessage({ type: 'INIT' });
    }
  };

  const handleFeedback = (feedbackCount) => {
    if (feedbackCount === 4) {
      setHistory([...history, { guess: currentGuess, feedback: 4 }]);
      setGameStatus('won');
      return;
    }

    const newHistory = [...history, { guess: currentGuess, feedback: feedbackCount }];
    setHistory(newHistory);
    
    setLoading(true);
    workerRef.current.postMessage({ 
      type: 'GUESS', 
      payload: { lastGuess: currentGuess, feedback: feedbackCount } 
    });
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center justify-center p-4 selection:bg-indigo-500 selection:text-white overflow-hidden relative font-sans">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-md w-full w-full space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
            数字读心术
          </h1>
          <p className="text-slate-400 text-sm">心里想一个0-9组成的4位数字。我会尝试猜出它。</p>
        </div>

        {/* Main Card */}
        <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8 shadow-2xl transition-all duration-300">
          
          {gameStatus === 'error' ? (
            <div className="text-center py-8 space-y-4">
              <div className="text-5xl">🤔</div>
              <h2 className="text-xl font-semibold text-red-400">出错了</h2>
              <p className="text-slate-400">你的反馈似乎前后矛盾。我找不到符合所有回答的数字。</p>
              <button 
                onClick={startNewGame}
                className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-medium transition-colors cursor-pointer"
              >
                重试
              </button>
            </div>
          ) : gameStatus === 'won' ? (
            <div className="text-center py-8 space-y-6">
              <div className="text-6xl animate-bounce">🎉</div>
              <h2 className="text-2xl font-bold text-green-400">我猜中了！</h2>
              <p className="text-slate-300">
                数字是 <span className="font-mono font-bold text-white text-xl mx-1">{currentGuess}</span>
              </p>
              <p className="text-sm text-slate-500">总共用了 {history.length} 次尝试。</p>
              <button 
                onClick={startNewGame}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold shadow-lg shadow-indigo-500/20 transition-all active:scale-[0.98] cursor-pointer"
              >
                再玩一次
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Current Guess Display */}
              <div className="text-center space-y-4">
                <div className="uppercase text-xs font-bold text-slate-500 tracking-wider">当前猜测</div>
                {loading ? (
                   <div className="h-16 flex items-center justify-center space-x-2">
                     <div className="w-3 h-3 bg-indigo-500 rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
                     <div className="w-3 h-3 bg-indigo-500 rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
                     <div className="w-3 h-3 bg-indigo-500 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
                   </div>
                ) : (
                  <div className="text-6xl font-mono font-bold text-white tracking-widest tabular-nums drop-shadow-lg">
                    {currentGuess || "----"}
                  </div>
                )}
              </div>

              {/* Feedback Controls */}
              <div className={`transition-opacity duration-300 ${loading ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                <p className="text-center text-sm text-slate-400 mb-4">
                   <span className="text-indigo-400 font-semibold">精确匹配</span> 的位数 (数字和位置都对)
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {[0, 1, 2, 3, 4].map((num) => (
                    <button
                      key={num}
                      onClick={() => handleFeedback(num)}
                      className={`
                        aspect-square rounded-xl text-xl font-bold font-mono transition-all duration-200 cursor-pointer
                        ${num === 4 
                          ? 'bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 hover:scale-105 shadow-[0_0_15px_rgba(74,222,128,0.1)]' 
                          : 'bg-slate-700/50 text-slate-200 border border-slate-600/50 hover:bg-slate-600/50 hover:scale-105 hover:border-indigo-500/50 hover:shadow-[0_0_15px_rgba(99,102,241,0.1)]'}
                      `}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* History */}
        {history.length > 0 && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between text-xs uppercase font-bold text-slate-500 px-2">
              <span>历史记录</span>
              <span>{history.length} 次猜测</span>
            </div>
            <div className="bg-slate-800/30 border border-slate-700/30 rounded-xl overflow-hidden backdrop-blur-sm">
              <div className="max-h-[200px] overflow-y-auto custom-scrollbar">
                <table className="w-full text-sm">
                  <thead className="bg-slate-800/50 text-slate-400 sticky top-0 backdrop-blur-md">
                    <tr>
                      <th className="py-2 px-4 text-left font-medium">猜测数字</th>
                      <th className="py-2 px-4 text-right font-medium">精确匹配数</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/50">
                    {history.slice().reverse().map((item, idx) => ( // Reverse to show latest first
                      <tr key={idx} className="hover:bg-slate-700/20 transition-colors">
                        <td className="py-2 px-4 font-mono text-slate-300">
                          <span className="opacity-50 mr-2 text-xs">#{history.length - idx}</span>
                          {item.guess}
                        </td>
                        <td className="py-2 px-4 text-right">
                          <span className={`
                            inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold
                            ${item.feedback === 0 ? 'bg-slate-700 text-slate-400' : 
                              item.feedback === 4 ? 'bg-green-500/20 text-green-400' : 'bg-indigo-500/20 text-indigo-400'}
                          `}>
                            {item.feedback}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
