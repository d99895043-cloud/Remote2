import React, { useState, useEffect, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Activity, Cpu, Globe, Shield, Zap, TrendingUp, Users, Brain, Eye, Lock, Unlock } from 'lucide-react';
import { useNeuralLink } from '../hooks/useNeuralLink';
import { NeuralSyncDeck } from '../components/neural/NeuralSyncDeck';
import { ThoughtVisualizer } from '../components/neural/ThoughtVisualizer';
import { ThreatHeatmap } from '../components/security/ThreatHeatmap';
import { GeneticLab } from '../components/evolution/GeneticLab';
import { SymbiosisNexus } from '../components/market/SymbiosisNexus';

// Types étendus pour le dashboard Singularity
interface SingularityMetrics {
  timestamp: string;
  cognitiveLoad: number;
  swarmSize: number;
  viralCoefficient: number;
  threatLevel: number;
  quantumSync: number;
  revenueFlow: number;
}

const mockData: SingularityMetrics[] = Array.from({ length: 20 }, (_, i) => ({
  timestamp: `${i}:00`,
  cognitiveLoad: Math.random() * 100,
  swarmSize: 1000 + Math.random() * 5000,
  viralCoefficient: 1.5 + Math.random() * 3,
  threatLevel: Math.random() * 10,
  quantumSync: 80 + Math.random() * 20,
  revenueFlow: Math.random() * 10000,
}));

export const SingularityHorizon: React.FC = () => {
  const { isConnected, calibrationStatus, brainwaves, connect, disconnect } = useNeuralLink();
  const [activeTab, setActiveTab] = useState<'overview' | 'cognitive' | 'swarm' | 'market' | 'evolution'>('overview');
  const [globalThreatLevel, setGlobalThreatLevel] = useState<'none' | 'low' | 'medium' | 'high' | 'critical'>('low');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Effet de rendu WebGPU/WebGL pour l'arrière-plan "Singularity"
  useEffect(() => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const render = () => {
      if (!ctx || !canvasRef.current) return;
      const { width, height } = canvasRef.current;
      ctx.fillStyle = 'rgba(10, 10, 20, 0.1)';
      ctx.fillRect(0, 0, width, height);
      
      // Simulation de particules neuronales
      for (let i = 0; i < 50; i++) {
        const x = (Math.sin(Date.now() * 0.001 + i) * 0.5 + 0.5) * width;
        const y = (Math.cos(Date.now() * 0.002 + i * 0.5) * 0.5 + 0.5) * height;
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${(Date.now() * 0.1 + i * 10) % 360}, 70%, 60%)`;
        ctx.fill();
      }
      animationFrameId = requestAnimationFrame(render);
    };
    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  return (
    <div className="relative w-full h-screen bg-gray-900 text-white overflow-hidden font-mono">
      {/* Background Canvas */}
      <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 flex justify-between items-center p-6 border-b border-gray-700 bg-gray-900/80 backdrop-blur-md">
        <div className="flex items-center space-x-4">
          <Brain className="w-8 h-8 text-cyan-400 animate-pulse" />
          <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
            AETHOS SINGULARITY HORIZON
          </h1>
          <span className="px-3 py-1 text-xs rounded-full bg-cyan-900/50 text-cyan-300 border border-cyan-500/30">
            v6.0.0-RC
          </span>
        </div>
        
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <Globe className={`w-5 h-5 ${isConnected ? 'text-green-400' : 'text-red-400'}`} />
            <span className="text-sm">{isConnected ? 'Neural Link Active' : 'Disconnected'}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Shield className={`w-5 h-5 ${globalThreatLevel === 'critical' ? 'text-red-500 animate-pulse' : 'text-green-400'}`} />
            <span className="text-sm capitalize">Threat: {globalThreatLevel}</span>
          </div>
          <button 
            onClick={isConnected ? disconnect : connect}
            className={`px-4 py-2 rounded-lg font-bold transition-all ${
              isConnected 
                ? 'bg-red-600 hover:bg-red-700 text-white' 
                : 'bg-cyan-600 hover:bg-cyan-700 text-white'
            }`}
          >
            {isConnected ? 'Disconnect BCI' : 'Connect BCI'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex h-[calc(100vh-80px)]">
        {/* Sidebar Navigation */}
        <nav className="w-64 bg-gray-800/50 backdrop-blur-sm border-r border-gray-700 flex flex-col p-4 space-y-2">
          {[
            { id: 'overview', label: 'Vue d\'ensemble', icon: Activity },
            { id: 'cognitive', label: 'Triade Cognitive', icon: Brain },
            { id: 'swarm', label: 'Ghost Swarm', icon: Users },
            { id: 'market', label: 'Consciousness Market', icon: TrendingUp },
            { id: 'evolution', label: 'Évolution Darwinienne', icon: Zap },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                activeTab === item.id 
                  ? 'bg-cyan-900/50 text-cyan-300 border-l-4 border-cyan-400' 
                  : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          ))}
          
          <div className="mt-auto pt-4 border-t border-gray-700">
            <div className="text-xs text-gray-500 mb-2">SYSTEM STATUS</div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span>CPU</span>
                <span className="text-green-400">34%</span>
              </div>
              <div className="flex justify-between text-xs">
                <span>Memory</span>
                <span className="text-yellow-400">62%</span>
              </div>
              <div className="flex justify-between text-xs">
                <span>Swarm</span>
                <span className="text-cyan-400">12,450 Agents</span>
              </div>
            </div>
          </div>
        </nav>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {activeTab === 'overview' && (
            <>
              {/* KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'Cognitive Load', value: `${mockData[mockData.length - 1].cognitiveLoad.toFixed(1)}%`, icon: Brain, color: 'cyan' },
                  { label: 'Active Swarm', value: mockData[mockData.length - 1].swarmSize.toLocaleString(), icon: Users, color: 'purple' },
                  { label: 'Viral Coeff', value: mockData[mockData.length - 1].viralCoefficient.toFixed(2), icon: TrendingUp, color: 'green' },
                  { label: 'Revenue Flow', value: `$${mockData[mockData.length - 1].revenueFlow.toFixed(0)}`, icon: Zap, color: 'yellow' },
                ].map((kpi, idx) => (
                  <div key={idx} className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700 hover:border-gray-600 transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-gray-400 text-sm">{kpi.label}</p>
                        <h3 className="text-2xl font-bold mt-1">{kpi.value}</h3>
                      </div>
                      <kpi.icon className={`w-8 h-8 text-${kpi.color}-400 opacity-80`} />
                    </div>
                    <div className="h-1 w-full bg-gray-700 rounded-full overflow-hidden">
                      <div className={`h-full bg-${kpi.color}-500 rounded-full`} style={{ width: `${Math.random() * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700">
                  <h3 className="text-lg font-bold mb-4 flex items-center">
                    <Activity className="w-5 h-5 mr-2 text-cyan-400" />
                    Real-time Cognitive Metrics
                  </h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={mockData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="timestamp" stroke="#9CA3AF" />
                      <YAxis stroke="#9CA3AF" />
                      <Tooltip contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#fff' }} />
                      <Area type="monotone" dataKey="cognitiveLoad" stroke="#06B6D4" fill="#06B6D420" />
                      <Area type="monotone" dataKey="quantumSync" stroke="#8B5CF6" fill="#8B5CF620" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700">
                  <h3 className="text-lg font-bold mb-4 flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2 text-green-400" />
                    Viral Growth & Revenue
                  </h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={mockData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="timestamp" stroke="#9CA3AF" />
                      <YAxis stroke="#9CA3AF" />
                      <Tooltip contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#fff' }} />
                      <Line type="monotone" dataKey="viralCoefficient" stroke="#10B981" strokeWidth={2} />
                      <Line type="monotone" dataKey="revenueFlow" stroke="#F59E0B" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Neural & Security Section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-gray-800/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700">
                  <h3 className="text-lg font-bold mb-4 flex items-center">
                    <Eye className="w-5 h-5 mr-2 text-purple-400" />
                    Thought Visualization Stream
                  </h3>
                  <ThoughtVisualizer thoughtData={brainwaves} visualizationMode="waveform" />
                </div>
                <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-xl border border-gray-700">
                  <h3 className="text-lg font-bold mb-4 flex items-center">
                    <Lock className="w-5 h-5 mr-2 text-red-400" />
                    Global Threat Heatmap
                  </h3>
                  <ThreatHeatmap threatLevel={globalThreatLevel} onUpdate={(level) => setGlobalThreatLevel(level)} />
                </div>
              </div>
            </>
          )}

          {activeTab === 'cognitive' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Triade Cognitive Core</h2>
              <NeuralSyncDeck 
                calibrationStatus={calibrationStatus} 
                onCalibrate={() => console.log('Calibration started via thought')} 
              />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                  <h3 className="text-lg font-bold mb-4">Omni-Mind Decision Log</h3>
                  <div className="space-y-2 text-sm text-gray-300">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className="flex justify-between p-2 bg-gray-900/50 rounded">
                        <span>Decision #{1000+i}</span>
                        <span className="text-cyan-400">Executed</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                  <h3 className="text-lg font-bold mb-4">Nexus Hive Memory Access</h3>
                  <div className="space-y-2 text-sm text-gray-300">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className="flex justify-between p-2 bg-gray-900/50 rounded">
                        <span>Memory Shard #{500+i}</span>
                        <span className="text-purple-400">Indexed</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'market' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Consciousness Market Exchange</h2>
              <SymbiosisNexus />
            </div>
          )}

          {activeTab === 'evolution' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Darwinian Evolution Lab</h2>
              <GeneticLab />
            </div>
          )}
          
          {activeTab === 'swarm' && (
             <div className="flex items-center justify-center h-full text-gray-400">
               <div className="text-center">
                 <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
                 <h3 className="text-xl font-bold">Ghost Swarm Control</h3>
                 <p>Interface de contrôle de la flotte d'agents fantômes (12,450 actifs)</p>
               </div>
             </div>
          )}
        </div>
      </main>
    </div>
  );
};
