/**
 * DarkSocialRadar - Page de Visualisation du Radar Dark Social
 */

import React, { useState, useEffect } from 'react';

interface DarkSocialMetrics {
  privateShares: number;
  messagingApps: Record<string, number>;
  emailForwards: number;
  detectionConfidence: number;
}

export const DarkSocialRadar: React.FC = () => {
  const [metrics, setMetrics] = useState<DarkSocialMetrics | null>(null);
  const [patterns, setPatterns] = useState<string[]>([]);

  useEffect(() => {
    // Simulation de fetch des données
    const fetchMetrics = async () => {
      setMetrics({
        privateShares: 4523,
        messagingApps: {
          whatsapp: 1823,
          telegram: 892,
          signal: 445,
          discord: 723,
          slack: 640
        },
        emailForwards: 234,
        detectionConfidence: 0.87
      });
      setPatterns(['Propagation rapide détectée', 'Pic d\'activité horaire']);
    };
    fetchMetrics();
  }, []);

  if (!metrics) {
    return <div className="p-8">Chargement du radar...</div>;
  }

  return (
    <div className="p-8 bg-gray-900 min-h-screen text-white">
      <h1 className="text-3xl font-bold mb-8">📡 Dark Social Radar</h1>
      
      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="bg-gray-800 p-6 rounded-lg">
          <h2 className="text-xl mb-4">Partages Privés</h2>
          <p className="text-4xl font-bold text-blue-400">{metrics.privateShares.toLocaleString()}</p>
        </div>
        
        <div className="bg-gray-800 p-6 rounded-lg">
          <h2 className="text-xl mb-4">Confiance de Détection</h2>
          <p className="text-4xl font-bold text-green-400">{(metrics.detectionConfidence * 100).toFixed(1)}%</p>
        </div>
      </div>

      <div className="bg-gray-800 p-6 rounded-lg mb-8">
        <h2 className="text-xl mb-4">Applications de Messagerie</h2>
        <div className="space-y-3">
          {Object.entries(metrics.messagingApps).map(([app, count]) => (
            <div key={app} className="flex items-center justify-between">
              <span className="capitalize">{app}</span>
              <div className="w-64 bg-gray-700 rounded-full h-4">
                <div 
                  className="bg-blue-500 h-4 rounded-full"
                  style={{ width: `${(count / 2000) * 100}%` }}
                />
              </div>
              <span>{count.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gray-800 p-6 rounded-lg">
        <h2 className="text-xl mb-4">Patterns Détectés</h2>
        <ul className="space-y-2">
          {patterns.map((pattern, i) => (
            <li key={i} className="flex items-center">
              <span className="text-yellow-400 mr-2">⚠️</span>
              {pattern}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
