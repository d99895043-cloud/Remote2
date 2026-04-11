import React, { useState, useEffect } from 'react';
import { Server, Database, Cloud, CheckCircle, AlertTriangle, Loader } from 'lucide-react';

interface DeploymentNode {
  id: string;
  name: string;
  type: 'kubernetes' | 'terraform' | 'docker' | 'manual';
  status: 'pending' | 'deploying' | 'success' | 'failed';
  progress: number;
  logs: string[];
}

const initialNodes: DeploymentNode[] = [
  { id: '1', name: 'Provision Cloud Infra', type: 'terraform', status: 'pending', progress: 0, logs: [] },
  { id: '2', name: 'Deploy Kubernetes Cluster', type: 'kubernetes', status: 'pending', progress: 0, logs: [] },
  { id: '3', name: 'Configure Cognitive Services', type: 'docker', status: 'pending', progress: 0, logs: [] },
  { id: '4', name: 'Initialize Ghost Swarm', type: 'manual', status: 'pending', progress: 0, logs: [] },
  { id: '5', name: 'Activate Neural Link BCI', type: 'manual', status: 'pending', progress: 0, logs: [] },
];

export const DeploymentNexus: React.FC = () => {
  const [nodes, setNodes] = useState<DeploymentNode[]>(initialNodes);
  const [isAutoDeploying, setIsAutoDeploying] = useState(false);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const simulateDeployment = async (nodeId: string) => {
    setNodes(prev => prev.map(node => 
      node.id === nodeId ? { ...node, status: 'deploying', logs: [...node.logs, `Starting deployment of ${node.name}...`] } : node
    ));

    const steps = [
      'Pulling latest container images...',
      'Validating configuration...',
      'Applying security policies...',
      'Initializing neural pathways...',
      'Establishing quantum sync...',
      'Deployment complete!'
    ];

    for (let i = 0; i < steps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 800));
      setNodes(prev => prev.map(node => 
        node.id === nodeId 
          ? { 
              ...node, 
              progress: Math.min(100, ((i + 1) / steps.length) * 100),
              logs: [...node.logs, steps[i]]
            } 
          : node
      ));
    }

    setNodes(prev => prev.map(node => 
      node.id === nodeId ? { ...node, status: 'success', progress: 100 } : node
    ));
  };

  const startAutoDeployment = async () => {
    setIsAutoDeploying(true);
    for (const node of initialNodes) {
      if (!isAutoDeploying) break;
      await simulateDeployment(node.id);
      // Auto-proceed to next after success
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    setIsAutoDeploying(false);
  };

  return (
    <div className="w-full h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 text-white p-8 overflow-hidden">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-gray-700 pb-6">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              IDAS - Intelligent Deployment Autonomous System
            </h1>
            <p className="text-gray-400 mt-2">Déploiement autonome et orchestré de l'infrastructure Aethos v6.0</p>
          </div>
          <button
            onClick={startAutoDeployment}
            disabled={isAutoDeploying}
            className={`px-6 py-3 rounded-lg font-bold flex items-center space-x-2 transition-all ${
              isAutoDeploying 
                ? 'bg-gray-700 cursor-not-allowed text-gray-400' 
                : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white shadow-lg shadow-cyan-500/30'
            }`}
          >
            {isAutoDeploying ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                <span>Déploiement en cours...</span>
              </>
            ) : (
              <>
                <Cloud className="w-5 h-5" />
                <span>Lancer IDAS Auto-Deploy</span>
              </>
            )}
          </button>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Deployment Nodes */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-xl font-bold flex items-center">
              <Server className="w-5 h-5 mr-2 text-blue-400" />
              Noeuds de Déploiement
            </h2>
            {nodes.map((node) => (
              <div
                key={node.id}
                onClick={() => setSelectedNode(node.id)}
                className={`p-6 rounded-xl border transition-all cursor-pointer ${
                  selectedNode === node.id 
                    ? 'bg-blue-900/20 border-blue-500 shadow-lg shadow-blue-500/10' 
                    : 'bg-gray-800/50 border-gray-700 hover:border-gray-600'
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-4">
                    {node.type === 'kubernetes' && <Cloud className="w-8 h-8 text-blue-400" />}
                    {node.type === 'terraform' && <Database className="w-8 h-8 text-purple-400" />}
                    {node.type === 'docker' && <Server className="w-8 h-8 text-cyan-400" />}
                    {node.type === 'manual' && <AlertTriangle className="w-8 h-8 text-yellow-400" />}
                    <div>
                      <h3 className="font-bold text-lg">{node.name}</h3>
                      <p className="text-sm text-gray-400 capitalize">{node.type}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {node.status === 'pending' && <div className="w-3 h-3 rounded-full bg-gray-500" />}
                    {node.status === 'deploying' && <Loader className="w-5 h-5 text-blue-400 animate-spin" />}
                    {node.status === 'success' && <CheckCircle className="w-6 h-6 text-green-400" />}
                    {node.status === 'failed' && <AlertTriangle className="w-6 h-6 text-red-400" />}
                  </div>
                </div>
                
                {/* Progress Bar */}
                {node.status !== 'pending' && (
                  <div className="mt-4">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-400">Progress</span>
                      <span className="text-blue-400">{node.progress.toFixed(0)}%</span>
                    </div>
                    <div className="h-2 w-full bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          node.status === 'success' ? 'bg-green-500' : 'bg-blue-500'
                        }`}
                        style={{ width: `${node.progress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Right: Logs & Details */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6 h-[600px] flex flex-col">
            <h3 className="text-lg font-bold mb-4 flex items-center">
              <Database className="w-5 h-5 mr-2 text-cyan-400" />
              Logs d'Exécution
            </h3>
            <div className="flex-1 overflow-y-auto font-mono text-sm space-y-2 bg-gray-900/80 p-4 rounded-lg border border-gray-800">
              {selectedNode ? (
                nodes.find(n => n.id === selectedNode)?.logs.map((log, idx) => (
                  <div key={idx} className="text-green-400">
                    <span className="text-gray-500">[{new Date().toLocaleTimeString()}]</span> {log}
                  </div>
                )) || <p className="text-gray-500">Sélectionnez un noeud pour voir les logs</p>
              ) : (
                <p className="text-gray-500">Sélectionnez un noeud pour voir les logs en temps réel</p>
              )}
              
              {isAutoDeploying && (
                <div className="mt-4 pt-4 border-t border-gray-700">
                  <div className="text-blue-400 animate-pulse">● IDAS en cours d'exécution...</div>
                </div>
              )}
            </div>
            
            {/* Quick Actions */}
            <div className="mt-6 space-y-2">
              <button className="w-full py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors">
                Exporter les logs
              </button>
              <button className="w-full py-2 bg-red-900/50 hover:bg-red-900/70 text-red-300 rounded-lg text-sm transition-colors">
                Arrêt d'urgence
              </button>
            </div>
          </div>
        </div>

        {/* Bottom: Architecture Visualization */}
        <div className="bg-gray-800/30 rounded-xl border border-gray-700 p-6">
          <h3 className="text-lg font-bold mb-4">Architecture Déployée</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
            {[
              { label: 'Kubernetes Cluster', status: nodes[1].status },
              { label: 'Cognitive Services', status: nodes[2].status },
              { label: 'Ghost Swarm Network', status: nodes[3].status },
              { label: 'Neural Link BCI', status: nodes[4].status },
              { label: 'Data Mesh', status: 'pending' },
            ].map((service, idx) => (
              <div key={idx} className="p-4 bg-gray-900/50 rounded-lg border border-gray-800">
                <div className={`w-3 h-3 mx-auto rounded-full mb-2 ${
                  service.status === 'success' ? 'bg-green-400' :
                  service.status === 'deploying' ? 'bg-blue-400 animate-pulse' :
                  service.status === 'failed' ? 'bg-red-400' : 'bg-gray-500'
                }`} />
                <p className="text-xs text-gray-400">{service.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
