/**
 * SingularityVerse - Dashboard Réalité Augmentée WebXR
 * Version 7.0 "OMNIPOTENCE"
 * 
 * Visualisation immersive de la flotte d'agents et des flux de données
 * dans un espace 3D accessible via casque VR/AR ou navigateur web.
 */

import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text, Sphere, Box } from '@react-three/drei';
import * as THREE from 'three';

export interface AgentNode {
  id: string;
  position: [number, number, number];
  status: 'active' | 'idle' | 'error' | 'evolving';
  platform: string;
  engagementScore: number;
}

export interface DataFlow {
  from: string;
  to: string;
  type: 'action' | 'data' | 'command';
  intensity: number;
}

export interface VerseState {
  totalAgents: number;
  activeAgents: number;
  totalActions: number;
  viralCoefficient: number;
  threatLevel: number;
}

const AgentSphere: React.FC<{ agent: AgentNode; onSelect: (id: string) => void }> = ({ agent, onSelect }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      meshRef.current.scale.setScalar(hovered ? 1.2 : 1);
    }
  });

  const getColor = () => {
    switch (agent.status) {
      case 'active': return '#00ff88';
      case 'idle': return '#888888';
      case 'error': return '#ff4444';
      case 'evolving': return '#00ccff';
      default: return '#ffffff';
    }
  };

  return (
    <group position={agent.position}>
      <Sphere
        ref={meshRef}
        args={[0.5, 32, 32]}
        onClick={() => onSelect(agent.id)}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <meshStandardMaterial
          color={getColor()}
          emissive={getColor()}
          emissiveIntensity={hovered ? 0.5 : 0.2}
          transparent
          opacity={0.8}
        />
      </Sphere>
      {hovered && (
        <Text
          position={[0, 1, 0]}
          fontSize={0.3}
          color="white"
          anchorX="center"
          anchorY="middle"
        >
          {agent.platform.toUpperCase()}
          {'\n'}
          Score: {agent.engagementScore}
        </Text>
      )}
    </group>
  );
};

const DataStream: React.FC<{ flow: DataFlow; nodes: AgentNode[] }> = ({ flow, nodes }) => {
  const fromNode = nodes.find(n => n.id === flow.from);
  const toNode = nodes.find(n => n.id === flow.to);
  
  if (!fromNode || !toNode) return null;

  const lineRef = useRef<THREE.Line>(null);
  
  useFrame((state) => {
    if (lineRef.current) {
      const positions = lineRef.current.geometry.attributes.position.array;
      const time = state.clock.elapsedTime * 2;
      
      // Animation du flux
      positions[1] = Math.sin(time) * 0.1;
      positions[4] = Math.sin(time + Math.PI) * 0.1;
      lineRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  const points = [
    new THREE.Vector3(...fromNode.position),
    new THREE.Vector3(...toNode.position),
  ];

  const geometry = new THREE.BufferGeometry().setFromPoints(points);

  return (
    <line ref={lineRef} geometry={geometry}>
      <lineBasicMaterial
        color={flow.type === 'action' ? '#00ffff' : flow.type === 'data' ? '#ff00ff' : '#ffff00'}
        transparent
        opacity={flow.intensity * 0.5}
        linewidth={2}
      />
    </line>
  );
};

const DashboardOverlay: React.FC<{ state: VerseState }> = ({ state }) => {
  return (
    <div style={{
      position: 'absolute',
      top: 20,
      left: 20,
      color: 'white',
      fontFamily: 'monospace',
      zIndex: 1000,
      background: 'rgba(0,0,0,0.7)',
      padding: '20px',
      borderRadius: '10px',
    }}>
      <h2 style={{ margin: '0 0 15px 0', fontSize: '24px' }}>🌌 SINGULARITY VERSE</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <div>
          <div style={{ fontSize: '12px', opacity: 0.7 }}>Total Agents</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#00ff88' }}>
            {state.totalAgents.toLocaleString()}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', opacity: 0.7 }}>Actifs</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#00ccff' }}>
            {state.activeAgents.toLocaleString()}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', opacity: 0.7 }}>Actions Totales</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#ff00ff' }}>
            {state.totalActions.toLocaleString()}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '12px', opacity: 0.7 }}>Coeff. Viral</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#ffff00' }}>
            {state.viralCoefficient.toFixed(2)}x
          </div>
        </div>
      </div>
      <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid rgba(255,255,255,0.2)' }}>
        <div style={{ fontSize: '12px', opacity: 0.7 }}>Niveau de Menace</div>
        <div style={{
          fontSize: '28px',
          fontWeight: 'bold',
          color: state.threatLevel < 0.3 ? '#00ff88' : state.threatLevel < 0.6 ? '#ffff00' : '#ff4444'
        }}>
          {(state.threatLevel * 100).toFixed(1)}%
        </div>
      </div>
    </div>
  );
};

const SingularityVerse: React.FC = () => {
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [verseState, setVerseState] = useState<VerseState>({
    totalAgents: 10000,
    activeAgents: 8542,
    totalActions: 2456789,
    viralCoefficient: 3.42,
    threatLevel: 0.15,
  });

  // Génération d'agents simulés
  const agents: AgentNode[] = Array.from({ length: 100 }, (_, i) => ({
    id: `agent-${i}`,
    position: [
      (Math.random() - 0.5) * 50,
      (Math.random() - 0.5) * 30,
      (Math.random() - 0.5) * 50,
    ],
    status: ['active', 'idle', 'error', 'evolving'][Math.floor(Math.random() * 4)] as any,
    platform: ['tiktok', 'instagram', 'twitter', 'facebook', 'linkedin'][Math.floor(Math.random() * 5)],
    engagementScore: Math.floor(Math.random() * 100),
  }));

  // Génération de flux de données
  const flows: DataFlow[] = Array.from({ length: 50 }, () => ({
    from: agents[Math.floor(Math.random() * agents.length)].id,
    to: agents[Math.floor(Math.random() * agents.length)].id,
    type: ['action', 'data', 'command'][Math.floor(Math.random() * 3)] as any,
    intensity: Math.random(),
  }));

  useEffect(() => {
    // Mise à jour en temps réel des statistiques
    const interval = setInterval(() => {
      setVerseState(prev => ({
        ...prev,
        activeAgents: prev.activeAgents + Math.floor(Math.random() * 10) - 5,
        totalActions: prev.totalActions + Math.floor(Math.random() * 100),
        viralCoefficient: Math.max(0.5, prev.viralCoefficient + (Math.random() - 0.5) * 0.1),
        threatLevel: Math.max(0, Math.min(1, prev.threatLevel + (Math.random() - 0.5) * 0.05)),
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#000011', position: 'relative' }}>
      <DashboardOverlay state={verseState} />
      
      <Canvas camera={{ position: [0, 20, 60], fov: 60 }}>
        <color attach="background" args={['#000011']} />
        <fog attach="fog" args={['#000011', 50, 150]} />
        
        <ambientLight intensity={0.3} />
        <pointLight position={[100, 100, 100]} intensity={1} />
        <pointLight position={[-100, -100, -100]} intensity={0.5} color="#00ffff" />
        
        {/* Rendu des agents */}
        {agents.map(agent => (
          <AgentSphere
            key={agent.id}
            agent={agent}
            onSelect={(id) => setSelectedAgent(id)}
          />
        ))}
        
        {/* Rendu des flux de données */}
        {flows.map((flow, i) => (
          <DataStream key={i} flow={flow} nodes={agents} />
        ))}
        
        {/* Contrôles de caméra */}
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          autoRotate={true}
          autoRotateSpeed={0.5}
        />
        
        {/* Grille de référence */}
        <gridHelper args={[100, 50, '#333333', '#111111']} />
      </Canvas>
      
      {/* Panneau d'information de l'agent sélectionné */}
      {selectedAgent && (
        <div style={{
          position: 'absolute',
          bottom: 20,
          right: 20,
          background: 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '20px',
          borderRadius: '10px',
          maxWidth: '300px',
          fontFamily: 'monospace',
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#00ccff' }}>
            Agent: {selectedAgent}
          </h3>
          <div style={{ fontSize: '12px', lineHeight: '1.6' }}>
            <div>Statut: <span style={{ color: '#00ff88' }}>Actif</span></div>
            <div>Plateforme: Instagram</div>
            <div>Engagement: 87%</div>
            <div>Dernière action: Publication vidéo</div>
            <div>Performance: Excellente</div>
          </div>
          <button
            onClick={() => setSelectedAgent(null)}
            style={{
              marginTop: '15px',
              padding: '8px 16px',
              background: '#00ccff',
              border: 'none',
              borderRadius: '5px',
              color: 'black',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            Fermer
          </button>
        </div>
      )}
    </div>
  );
};

export default SingularityVerse;
