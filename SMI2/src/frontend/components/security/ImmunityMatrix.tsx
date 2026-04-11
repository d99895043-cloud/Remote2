/**
 * ImmunityMatrix - Matrice de sécurité et d'immunité système
 * Visualisation de l'état de sécurité en temps réel
 */

import React, { useState, useEffect } from 'react';

interface SecurityLayer {
  id: string;
  name: string;
  status: 'secure' | 'warning' | 'critical' | 'unknown';
  integrity: number;
  threats: number;
  lastScan: number;
}

interface ThreatEvent {
  id: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  source: string;
  timestamp: number;
  mitigated: boolean;
}

interface ImmunityMatrixProps {
  autoScan?: boolean;
  showThreats?: boolean;
}

export const ImmunityMatrix: React.FC<ImmunityMatrixProps> = ({
  autoScan = true,
  showThreats = true
}) => {
  const [layers, setLayers] = useState<SecurityLayer[]>([]);
  const [threats, setThreats] = useState<ThreatEvent[]>([]);
  const [overallScore, setOverallScore] = useState(100);
  const [isScanning, setIsScanning] = useState(false);

  // Initialisation des couches de sécurité
  useEffect(() => {
    const initialLayers: SecurityLayer[] = [
      { id: 'crypto', name: 'Chiffrement Post-Quantique', status: 'secure', integrity: 100, threats: 0, lastScan: Date.now() },
      { id: 'network', name: 'Firewall Intelligent', status: 'secure', integrity: 98, threats: 0, lastScan: Date.now() },
      { id: 'identity', name: 'Gestion des Identités', status: 'secure', integrity: 100, threats: 0, lastScan: Date.now() },
      { id: 'data', name: 'Protection des Données', status: 'secure', integrity: 99, threats: 0, lastScan: Date.now() },
      { id: 'compliance', name: 'Conformité RGPD/CCPA', status: 'secure', integrity: 100, threats: 0, lastScan: Date.now() },
      { id: 'audit', name: 'Journalisation Immutable', status: 'secure', integrity: 100, threats: 0, lastScan: Date.now() }
    ];
    setLayers(initialLayers);
  }, []);

  // Simulation des scans de sécurité
  useEffect(() => {
    if (!autoScan) return;

    const interval = setInterval(() => {
      setIsScanning(true);
      
      setTimeout(() => {
        setLayers(prev => prev.map(layer => {
          // Simulation aléatoire de menaces
          const threatChance = Math.random();
          let newThreats = layer.threats;
          let newIntegrity = layer.integrity;
          let newStatus: SecurityLayer['status'] = layer.status;

          if (threatChance > 0.95) {
            newThreats += 1;
            newIntegrity = Math.max(0, layer.integrity - Math.random() * 5);
            
            if (newIntegrity < 50) newStatus = 'critical';
            else if (newIntegrity < 75) newStatus = 'warning';
          } else if (layer.threats > 0 && threatChance > 0.7) {
            // Mitigation automatique
            newThreats = Math.max(0, layer.threats - 1);
            newIntegrity = Math.min(100, layer.integrity + 2);
            newStatus = 'secure';
          }

          return {
            ...layer,
            threats: newThreats,
            integrity: newIntegrity,
            status: newStatus,
            lastScan: Date.now()
          };
        }));

        // Génération de nouvelles menaces
        if (Math.random() > 0.9) {
          const threatTypes = ['Intrusion Attempt', 'DDoS Attack', 'Data Exfiltration', 'Malware Detection', 'Unauthorized Access'];
          const severities: ThreatEvent['severity'][] = ['low', 'medium', 'high', 'critical'];
          
          const newThreat: ThreatEvent = {
            id: `threat-${Date.now()}`,
            type: threatTypes[Math.floor(Math.random() * threatTypes.length)],
            severity: severities[Math.floor(Math.random() * severities.length)],
            source: `IP: ${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`,
            timestamp: Date.now(),
            mitigated: false
          };

          setThreats(prev => [newThreat, ...prev].slice(0, 10));

          // Mitigation automatique après délai
          setTimeout(() => {
            setThreats(prev => prev.map(t => 
              t.id === newThreat.id ? { ...t, mitigated: true } : t
            ));
          }, 3000 + Math.random() * 5000);
        }

        setIsScanning(false);
      }, 1000);
    }, 5000);

    return () => clearInterval(interval);
  }, [autoScan]);

  // Calcul du score global
  useEffect(() => {
    const avgIntegrity = layers.reduce((acc, layer) => acc + layer.integrity, 0) / (layers.length || 1);
    const activeThreats = threats.filter(t => !t.mitigated).length;
    const threatPenalty = activeThreats * 5;
    setOverallScore(Math.max(0, Math.min(100, avgIntegrity - threatPenalty)));
  }, [layers, threats]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'secure': return 'bg-emerald-500';
      case 'warning': return 'bg-amber-500';
      case 'critical': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'text-blue-400 bg-blue-900/30';
      case 'medium': return 'text-amber-400 bg-amber-900/30';
      case 'high': return 'text-orange-400 bg-orange-900/30';
      case 'critical': return 'text-red-400 bg-red-900/30';
      default: return 'text-gray-400 bg-gray-900/30';
    }
  };

  return (
    <div className="immunity-matrix bg-gradient-to-br from-slate-900 via-emerald-900 to-teal-900 rounded-xl p-6">
      <div className="header mb-6">
        <h3 className="text-2xl font-bold text-white flex items-center gap-3">
          <span className="text-3xl">🛡️</span>
          Immunity Matrix
        </h3>
        <p className="text-emerald-200 mt-2">
          Score de Sécurité: <span className={`font-bold ${overallScore > 80 ? 'text-emerald-400' : overallScore > 50 ? 'text-amber-400' : 'text-red-400'}`}>{overallScore.toFixed(0)}%</span>
          {isScanning && ' • Scan en cours...'}
        </p>
      </div>

      {/* Score global */}
      <div className="overall-score mb-6">
        <div className="flex justify-between text-emerald-200 mb-2">
          <span>Niveau de Protection Global</span>
          <span>{overallScore.toFixed(0)}%</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-6 overflow-hidden">
          <div 
            className={`h-full transition-all duration-500 ${
              overallScore > 80 ? 'bg-gradient-to-r from-emerald-500 to-teal-500' :
              overallScore > 50 ? 'bg-gradient-to-r from-amber-500 to-orange-500' :
              'bg-gradient-to-r from-red-500 to-pink-500'
            }`}
            style={{ width: `${overallScore}%` }}
          />
        </div>
      </div>

      {/* Couches de sécurité */}
      <div className="security-layers grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {layers.map(layer => (
          <div key={layer.id} className="security-layer bg-slate-800/50 rounded-lg p-4 border border-slate-700">
            <div className="flex justify-between items-start mb-3">
              <h4 className="text-white font-semibold">{layer.name}</h4>
              <div className={`w-3 h-3 rounded-full ${getStatusColor(layer.status)} animate-pulse`} />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Intégrité</span>
                <span className="text-white">{layer.integrity.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div 
                  className={`rounded-full h-full transition-all ${getStatusColor(layer.status)}`}
                  style={{ width: `${layer.integrity}%` }}
                />
              </div>
              
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Menaces</span>
                <span className={`${layer.threats > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                  {layer.threats}
                </span>
              </div>
              
              <div className="text-xs text-slate-500">
                Dernier scan: {new Date(layer.lastScan).toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Liste des menaces */}
      {showThreats && threats.length > 0 && (
        <div className="threats-section">
          <h4 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <span className="text-xl">⚠️</span>
            Menaces Détectées
          </h4>
          <div className="threats-list space-y-2">
            {threats.map(threat => (
              <div 
                key={threat.id}
                className={`threat-item p-3 rounded-lg border transition-all ${
                  threat.mitigated 
                    ? 'bg-emerald-900/20 border-emerald-800 opacity-60' 
                    : 'bg-red-900/20 border-red-800'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${getSeverityColor(threat.severity)}`}>
                        {threat.severity.toUpperCase()}
                      </span>
                      <span className="text-white font-medium">{threat.type}</span>
                    </div>
                    <div className="text-sm text-slate-400">{threat.source}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500">
                      {new Date(threat.timestamp).toLocaleTimeString()}
                    </div>
                    {threat.mitigated && (
                      <div className="text-xs text-emerald-400 mt-1">✓ Neutralisée</div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImmunityMatrix;
