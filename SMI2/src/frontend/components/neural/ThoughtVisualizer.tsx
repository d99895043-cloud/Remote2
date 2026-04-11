/**
 * ThoughtVisualizer - Visualisation des pensées en temps réel
 * Interface de représentation graphique des patterns cognitifs
 */

import React, { useState, useEffect, useRef } from 'react';

interface ThoughtPattern {
  id: string;
  type: 'idea' | 'emotion' | 'memory' | 'decision';
  intensity: number;
  clarity: number;
  timestamp: number;
  color: string;
  connections: string[];
}

interface ThoughtNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  pattern: ThoughtPattern;
}

interface ThoughtVisualizerProps {
  thoughts?: ThoughtPattern[];
  autoGenerate?: boolean;
  showConnections?: boolean;
}

export const ThoughtVisualizer: React.FC<ThoughtVisualizerProps> = ({
  thoughts = [],
  autoGenerate = true,
  showConnections = true
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [nodes, setNodes] = useState<ThoughtNode[]>([]);
  const [activeThought, setActiveThought] = useState<ThoughtPattern | null>(null);

  // Génération automatique de pensées simulées
  useEffect(() => {
    if (!autoGenerate) return;

    const generateThought = (): ThoughtPattern => {
      const types: ('idea' | 'emotion' | 'memory' | 'decision')[] = ['idea', 'emotion', 'memory', 'decision'];
      const colors = {
        idea: '#3B82F6',
        emotion: '#EC4899',
        memory: '#8B5CF6',
        decision: '#10B981'
      };
      
      const type = types[Math.floor(Math.random() * types.length)];
      return {
        id: `thought-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type,
        intensity: Math.random(),
        clarity: Math.random(),
        timestamp: Date.now(),
        color: colors[type],
        connections: []
      };
    };

    const interval = setInterval(() => {
      const newThought = generateThought();
      
      setNodes(prev => {
        const newNode: ThoughtNode = {
          x: Math.random() * 800,
          y: Math.random() * 600,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          pattern: newThought
        };
        
        // Connexions avec les pensées similaires
        const similarNodes = prev.filter(n => 
          n.pattern.type === newThought.type && 
          Math.abs(n.pattern.intensity - newThought.intensity) < 0.3
        );
        
        newNode.pattern.connections = similarNodes.map(n => n.pattern.id);
        
        const updated = [...prev, newNode].slice(-20); // Garder max 20 pensées
        
        // Mettre à jour les connexions réciproques
        updated.forEach(node => {
          if (node.pattern.connections.includes(newThought.id)) {
            // Connection exists
          }
        });
        
        return updated;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [autoGenerate]);

  // Animation et rendu canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Mise à jour des positions
      setNodes(prev => prev.map(node => ({
        ...node,
        x: Math.max(50, Math.min(750, node.x + node.vx)),
        y: Math.max(50, Math.min(550, node.y + node.vy)),
        vx: node.vx + (Math.random() - 0.5) * 0.1,
        vy: node.vy + (Math.random() - 0.5) * 0.1
      })));

      // Dessiner les connexions
      if (showConnections) {
        nodes.forEach((node, idx) => {
          node.pattern.connections.forEach(connId => {
            const targetNode = nodes.find(n => n.pattern.id === connId);
            if (targetNode) {
              ctx.beginPath();
              ctx.moveTo(node.x, node.y);
              ctx.lineTo(targetNode.x, targetNode.y);
              ctx.strokeStyle = `${node.pattern.color}40`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          });
        });
      }

      // Dessiner les noeuds
      nodes.forEach(node => {
        const radius = 10 + node.pattern.intensity * 20;
        
        // Glow effect
        const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, radius * 2);
        gradient.addColorStop(0, `${node.pattern.color}80`);
        gradient.addColorStop(1, 'transparent');
        
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius * 2, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
        
        // Core
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = node.pattern.color;
        ctx.fill();
        
        // Label
        ctx.fillStyle = 'white';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(node.pattern.type.substring(0, 3).toUpperCase(), node.x, node.y + 4);
      });

      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => cancelAnimationFrame(animationId);
  }, [nodes, showConnections]);

  const getThoughtIcon = (type: string) => {
    switch (type) {
      case 'idea': return '💡';
      case 'emotion': return '❤️';
      case 'memory': return '📸';
      case 'decision': return '⚡';
      default: return '🧠';
    }
  };

  return (
    <div className="thought-visualizer bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 rounded-xl p-6">
      <div className="header mb-4">
        <h3 className="text-2xl font-bold text-white flex items-center gap-3">
          <span className="text-3xl">✨</span>
          Thought Visualizer
        </h3>
        <p className="text-purple-200 mt-2">
          {nodes.length} pensées actives | Patterns cognitifs en temps réel
        </p>
      </div>

      {/* Canvas de visualisation */}
      <div className="canvas-container mb-4 rounded-lg overflow-hidden border border-purple-500/30">
        <canvas
          ref={canvasRef}
          width={800}
          height={600}
          className="w-full h-auto bg-indigo-950/50"
        />
      </div>

      {/* Légende */}
      <div className="legend grid grid-cols-4 gap-4 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-blue-500"></div>
          <span className="text-purple-200 text-sm">Idée</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-pink-500"></div>
          <span className="text-purple-200 text-sm">Émotion</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-violet-500"></div>
          <span className="text-purple-200 text-sm">Mémoire</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-emerald-500"></div>
          <span className="text-purple-200 text-sm">Décision</span>
        </div>
      </div>

      {/* Liste des pensées récentes */}
      <div className="recent-thoughts">
        <h4 className="text-lg font-semibold text-white mb-3">Pensées Récentes</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {nodes.slice(-8).reverse().map((node) => (
            <div
              key={node.pattern.id}
              className="thought-card bg-purple-800/50 rounded-lg p-3 cursor-pointer hover:bg-purple-700/50 transition-all"
              onClick={() => setActiveThought(node.pattern)}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">{getThoughtIcon(node.pattern.type)}</span>
                <span className="text-purple-200 text-sm capitalize">{node.pattern.type}</span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-purple-300">Intensité</span>
                  <span className="text-white">{(node.pattern.intensity * 100).toFixed(0)}%</span>
                </div>
                <div className="w-full bg-purple-950 rounded-full h-2">
                  <div
                    className="rounded-full h-full transition-all"
                    style={{ width: `${node.pattern.intensity * 100}%`, backgroundColor: node.pattern.color }}
                  />
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-purple-300">Clarté</span>
                  <span className="text-white">{(node.pattern.clarity * 100).toFixed(0)}%</span>
                </div>
                <div className="w-full bg-purple-950 rounded-full h-2">
                  <div
                    className="rounded-full h-full transition-all"
                    style={{ width: `${node.pattern.clarity * 100}%`, backgroundColor: node.pattern.color }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Détails de la pensée active */}
      {activeThought && (
        <div className="active-thought-detail mt-6 p-4 bg-purple-800/30 border border-purple-500/30 rounded-lg">
          <div className="flex justify-between items-start mb-3">
            <h5 className="text-lg font-semibold text-white flex items-center gap-2">
              <span className="text-2xl">{getThoughtIcon(activeThought.type)}</span>
              Pensée Active
            </h5>
            <button
              onClick={() => setActiveThought(null)}
              className="text-purple-300 hover:text-white"
            >
              ✕
            </button>
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-purple-300">Type:</span>
              <span className="text-white ml-2 capitalize">{activeThought.type}</span>
            </div>
            <div>
              <span className="text-purple-300">Intensité:</span>
              <span className="text-white ml-2">{(activeThought.intensity * 100).toFixed(1)}%</span>
            </div>
            <div>
              <span className="text-purple-300">Clarté:</span>
              <span className="text-white ml-2">{(activeThought.clarity * 100).toFixed(1)}%</span>
            </div>
            <div>
              <span className="text-purple-300">Connexions:</span>
              <span className="text-white ml-2">{activeThought.connections.length}</span>
            </div>
            <div>
              <span className="text-purple-300">Timestamp:</span>
              <span className="text-white ml-2">{new Date(activeThought.timestamp).toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ThoughtVisualizer;
