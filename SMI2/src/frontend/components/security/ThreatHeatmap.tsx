/**
 * ThreatHeatmap - Carte thermique des menaces en temps réel
 * Visualisation géographique et analytique des attaques
 */

import React, { useState, useEffect } from 'react';

interface ThreatLocation {
  id: string;
  latitude: number;
  longitude: number;
  intensity: number;
  type: string;
  country: string;
  city: string;
}

interface ThreatStatistic {
  label: string;
  value: number;
  change: number;
  trend: 'up' | 'down' | 'stable';
}

interface ThreatHeatmapProps {
  autoUpdate?: boolean;
  showStatistics?: boolean;
}

export const ThreatHeatmap: React.FC<ThreatHeatmapProps> = ({
  autoUpdate = true,
  showStatistics = true
}) => {
  const [locations, setLocations] = useState<ThreatLocation[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<ThreatLocation | null>(null);
  const [stats, setStats] = useState<ThreatStatistic[]>([]);

  // Génération de données de menaces simulées
  useEffect(() => {
    const generateLocations = (): ThreatLocation[] => {
      const threatTypes = ['DDoS', 'Malware', 'Phishing', 'Ransomware', 'Botnet', 'APT'];
      const countries = [
        { code: 'US', name: 'États-Unis', cities: ['New York', 'Los Angeles', 'Chicago'] },
        { code: 'CN', name: 'Chine', cities: ['Beijing', 'Shanghai', 'Shenzhen'] },
        { code: 'RU', name: 'Russie', cities: ['Moscow', 'Saint Petersburg'] },
        { code: 'BR', name: 'Brésil', cities: ['São Paulo', 'Rio de Janeiro'] },
        { code: 'IN', name: 'Inde', cities: ['Mumbai', 'Delhi', 'Bangalore'] },
        { code: 'DE', name: 'Allemagne', cities: ['Berlin', 'Frankfurt', 'Munich'] },
        { code: 'FR', name: 'France', cities: ['Paris', 'Lyon', 'Marseille'] },
        { code: 'GB', name: 'Royaume-Uni', cities: ['London', 'Manchester'] }
      ];

      return Array.from({ length: 15 }, (_, i) => {
        const country = countries[Math.floor(Math.random() * countries.length)];
        const city = country.cities[Math.floor(Math.random() * country.cities.length)];
        
        return {
          id: `threat-loc-${Date.now()}-${i}`,
          latitude: (Math.random() - 0.5) * 160,
          longitude: (Math.random() - 0.5) * 80,
          intensity: Math.random(),
          type: threatTypes[Math.floor(Math.random() * threatTypes.length)],
          country: country.name,
          city
        };
      });
    };

    setLocations(generateLocations());

    if (!autoUpdate) return;

    const interval = setInterval(() => {
      setLocations(prev => {
        const updated = prev.map(loc => ({
          ...loc,
          intensity: Math.max(0, Math.min(1, loc.intensity + (Math.random() - 0.5) * 0.2)),
          type: Math.random() > 0.9 ? ['DDoS', 'Malware', 'Phishing', 'Ransomware', 'Botnet', 'APT'][Math.floor(Math.random() * 6)] : loc.type
        }));

        // Ajouter de nouvelles menaces occasionnellement
        if (Math.random() > 0.8) {
          const newLoc = generateLocations()[0];
          return [...updated.slice(1), newLoc];
        }

        return updated;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [autoUpdate]);

  // Mise à jour des statistiques
  useEffect(() => {
    const calculateStats = (): ThreatStatistic[] => {
      const totalThreats = locations.length;
      const highIntensity = locations.filter(l => l.intensity > 0.7).length;
      const ddosAttacks = locations.filter(l => l.type === 'DDoS').length;
      const avgIntensity = locations.reduce((acc, l) => acc + l.intensity, 0) / (locations.length || 1);

      return [
        { label: 'Menaces Actives', value: totalThreats, change: Math.floor(Math.random() * 20) - 10, trend: 'up' },
        { label: 'Haute Intensité', value: highIntensity, change: Math.floor(Math.random() * 10) - 5, trend: 'stable' },
        { label: 'Attaques DDoS', value: ddosAttacks, change: Math.floor(Math.random() * 15) - 8, trend: 'down' },
        { label: 'Intensité Moyenne', value: Math.round(avgIntensity * 100), change: Math.floor(Math.random() * 5) - 2, trend: 'up' }
      ];
    };

    setStats(calculateStats());
  }, [locations]);

  const getIntensityColor = (intensity: number) => {
    if (intensity > 0.8) return 'bg-red-500 shadow-red-500/50';
    if (intensity > 0.6) return 'bg-orange-500 shadow-orange-500/50';
    if (intensity > 0.4) return 'bg-yellow-500 shadow-yellow-500/50';
    if (intensity > 0.2) return 'bg-blue-500 shadow-blue-500/50';
    return 'bg-green-500 shadow-green-500/50';
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return '↑';
      case 'down': return '↓';
      default: return '→';
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'text-red-400';
      case 'down': return 'text-emerald-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="threat-heatmap bg-gradient-to-br from-red-900 via-slate-900 to-orange-900 rounded-xl p-6">
      <div className="header mb-6">
        <h3 className="text-2xl font-bold text-white flex items-center gap-3">
          <span className="text-3xl">🗺️</span>
          Threat Heatmap
        </h3>
        <p className="text-red-200 mt-2">
          Surveillance mondiale des menaces en temps réel
        </p>
      </div>

      {/* Statistiques */}
      {showStatistics && stats.length > 0 && (
        <div className="stats-grid grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {stats.map((stat, idx) => (
            <div key={idx} className="stat-card bg-slate-800/50 rounded-lg p-4 border border-slate-700">
              <div className="text-slate-400 text-sm mb-1">{stat.label}</div>
              <div className="flex items-end justify-between">
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className={`text-sm ${getTrendColor(stat.trend)}`}>
                  {getTrendIcon(stat.trend)} {Math.abs(stat.change)}%
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Carte thermique simplifiée */}
      <div className="heatmap-container mb-6 relative bg-slate-900 rounded-lg overflow-hidden border border-slate-700" style={{ height: '400px' }}>
        {/* Grille de fond */}
        <div className="absolute inset-0 opacity-20">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={`h-${i}`} className="absolute w-full h-px bg-slate-600" style={{ top: `${i * 10}%` }} />
          ))}
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={`v-${i}`} className="absolute h-full w-px bg-slate-600" style={{ left: `${i * 5}%` }} />
          ))}
        </div>

        {/* Points de menace */}
        {locations.map((location) => (
          <div
            key={location.id}
            className={`absolute cursor-pointer transition-all duration-300 hover:scale-150`}
            style={{
              left: `${((location.longitude + 180) / 360) * 100}%`,
              top: `${((90 - location.latitude) / 180) * 100}%`,
            }}
            onClick={() => setSelectedLocation(location)}
          >
            <div className={`w-4 h-4 rounded-full ${getIntensityColor(location.intensity)} shadow-lg animate-pulse`} />
            {location.intensity > 0.7 && (
              <div className="absolute inset-0 w-4 h-4 rounded-full bg-red-500/30 animate-ping" />
            )}
          </div>
        ))}

        {/* Légende */}
        <div className="absolute bottom-4 left-4 bg-slate-800/90 rounded-lg p-3 text-xs">
          <div className="text-white font-semibold mb-2">Intensité</div>
          <div className="flex gap-2">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-slate-300">Critique</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-orange-500"></div>
              <span className="text-slate-300">Élevée</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <span className="text-slate-300">Moyenne</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span className="text-slate-300">Faible</span>
            </div>
          </div>
        </div>
      </div>

      {/* Détails de la menace sélectionnée */}
      {selectedLocation && (
        <div className="threat-detail bg-slate-800/50 rounded-lg p-4 border border-slate-700">
          <div className="flex justify-between items-start mb-3">
            <h4 className="text-lg font-semibold text-white flex items-center gap-2">
              <span className="text-xl">📍</span>
              Détail de la Menace
            </h4>
            <button
              onClick={() => setSelectedLocation(null)}
              className="text-slate-400 hover:text-white"
            >
              ✕
            </button>
          </div>
          
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <div className="text-slate-400 text-sm">Localisation</div>
              <div className="text-white font-medium">{selectedLocation.city}, {selectedLocation.country}</div>
              <div className="text-slate-500 text-xs mt-1">
                Lat: {selectedLocation.latitude.toFixed(2)}, Lon: {selectedLocation.longitude.toFixed(2)}
              </div>
            </div>
            
            <div>
              <div className="text-slate-400 text-sm">Type de Menace</div>
              <div className="text-white font-medium">{selectedLocation.type}</div>
              <div className="mt-2">
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  selectedLocation.intensity > 0.7 ? 'bg-red-900/50 text-red-400' :
                  selectedLocation.intensity > 0.5 ? 'bg-orange-900/50 text-orange-400' :
                  'bg-blue-900/50 text-blue-400'
                }`}>
                  Intensité: {(selectedLocation.intensity * 100).toFixed(0)}%
                </span>
              </div>
            </div>
            
            <div>
              <div className="text-slate-400 text-sm">Actions Recommandées</div>
              <ul className="text-white text-sm space-y-1 mt-1">
                <li>• Renforcer la surveillance</li>
                <li>• Activer les contre-mesures</li>
                <li>• Notifier les équipes sécurité</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ThreatHeatmap;
