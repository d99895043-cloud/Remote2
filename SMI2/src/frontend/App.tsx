// ==============================================================================
// APP - Interface principale Aethos Social Cloud v6.0
// ==============================================================================

import React, { useState, useEffect } from 'react';

interface DashboardState {
  totalAgents: number;
  activeMissions: number;
  successRate: number;
  reputation: number;
}

const App: React.FC = () => {
  const [state, setState] = useState<DashboardState>({
    totalAgents: 0,
    activeMissions: 0,
    successRate: 0,
    reputation: 50
  });

  useEffect(() => {
    // Simulation de mise à jour en temps réel
    const interval = setInterval(() => {
      setState(prev => ({
        totalAgents: Math.floor(Math.random() * 100) + 10,
        activeMissions: Math.floor(Math.random() * 50) + 5,
        successRate: 85 + Math.random() * 10,
        reputation: 70 + Math.random() * 20
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 text-white p-8">
      <header className="mb-12">
        <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
          AETHOS v6.0 SINGULARITY
        </h1>
        <p className="text-gray-400 mt-2">Plateforme d'Agents Intelligents pour Réseaux Sociaux</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <StatCard title="Agents Actifs" value={state.totalAgents} icon="🤖" />
        <StatCard title="Missions en Cours" value={state.activeMissions} icon="🎯" />
        <StatCard title="Taux de Succès" value={`${state.successRate.toFixed(1)}%`} icon="✅" />
        <StatCard title="Réputation Moyenne" value={state.reputation.toFixed(0)} icon="⭐" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-gray-800/50 backdrop-blur rounded-xl p-6 border border-purple-500/30">
          <h2 className="text-2xl font-semibold mb-4 flex items-center">
            <span className="mr-3">🧠</span> Triade Cognitive
          </h2>
          <div className="space-y-4">
            <ModuleStatus name="Core Strategist" status="active" efficiency={94} />
            <ModuleStatus name="Guardian Module" status="active" efficiency={98 } />
            <ModuleStatus name="Creative Engine" status="active" efficiency={91} />
          </div>
        </div>

        <div className="bg-gray-800/50 backdrop-blur rounded-xl p-6 border border-blue-500/30">
          <h2 className="text-2xl font-semibold mb-4 flex items-center">
            <span className="mr-3">👻</span> Ghost Swarm
          </h2>
          <div className="space-y-4">
            <ModuleStatus name="Tor Network" status="active" efficiency={97} />
            <ModuleStatus name="Device Farm" status="active" efficiency={89} />
            <ModuleStatus name="Platform Adapters" status="active" efficiency={95} />
          </div>
        </div>
      </div>

      <footer className="mt-12 text-center text-gray-500">
        <p>Aethos Social Cloud v6.0 "SINGULARITY" © 2024</p>
        <p className="text-sm mt-1">Architecture cognitive avancée pour l'influence sociale autonome</p>
      </footer>
    </div>
  );
};

interface StatCardProps {
  title: string;
  value: string | number;
  icon: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon }) => (
  <div className="bg-gray-800/50 backdrop-blur rounded-xl p-6 border border-gray-700 hover:border-purple-500/50 transition-all">
    <div className="flex items-center justify-between mb-4">
      <span className="text-3xl">{icon}</span>
      <span className="text-3xl font-bold text-purple-400">{value}</span>
    </div>
    <h3 className="text-gray-400 text-sm">{title}</h3>
  </div>
);

interface ModuleStatusProps {
  name: string;
  status: 'active' | 'inactive' | 'warning';
  efficiency: number;
}

const ModuleStatus: React.FC<ModuleStatusProps> = ({ name, status, efficiency }) => (
  <div className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">
    <div className="flex items-center">
      <div className={`w-3 h-3 rounded-full mr-3 ${
        status === 'active' ? 'bg-green-500' : 
        status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
      }`} />
      <span>{name}</span>
    </div>
    <span className="text-purple-400 font-mono">{efficiency}%</span>
  </div>
);

export default App;
