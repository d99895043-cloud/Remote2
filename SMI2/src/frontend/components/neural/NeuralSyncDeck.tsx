/**
 * NeuralSyncDeck - Composant de calibration pour le contrôle BCI (Cerveau-Machine)
 * Interface de synchronisation neuronale pour Aethos Social Cloud v6.0
 */

import React, { useState, useEffect, useCallback } from 'react';

interface NeuralSignal {
  frequency: number;
  amplitude: number;
  channel: string;
  timestamp: number;
}

interface CalibrationData {
  alphaWaves: number;
  betaWaves: number;
  thetaWaves: number;
  gammaWaves: number;
  syncLevel: number;
}

interface NeuralSyncDeckProps {
  onSyncComplete?: (calibration: CalibrationData) => void;
  bciDeviceId?: string;
}

export const NeuralSyncDeck: React.FC<NeuralSyncDeckProps> = ({
  onSyncComplete,
  bciDeviceId = 'default-bci-001'
}) => {
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [syncLevel, setSyncLevel] = useState(0);
  const [signals, setSignals] = useState<NeuralSignal[]>([]);
  const [calibrationData, setCalibrationData] = useState<CalibrationData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Simulation de la lecture des signaux neuronaux
  const readNeuralSignals = useCallback(() => {
    const channels = ['FP1', 'FP2', 'F3', 'F4', 'C3', 'C4', 'P3', 'P4', 'O1', 'O2'];
    const newSignals: NeuralSignal[] = channels.map(channel => ({
      frequency: Math.random() * 50 + 1, // 1-51 Hz
      amplitude: Math.random() * 100,
      channel,
      timestamp: Date.now()
    }));
    setSignals(newSignals);
    return newSignals;
  }, []);

  // Calcul des ondes cérébrales
  const calculateBrainWaves = useCallback((neuralSignals: NeuralSignal[]) => {
    const delta = neuralSignals.filter(s => s.frequency < 4).reduce((acc, s) => acc + s.amplitude, 0);
    const theta = neuralSignals.filter(s => s.frequency >= 4 && s.frequency < 8).reduce((acc, s) => acc + s.amplitude, 0);
    const alpha = neuralSignals.filter(s => s.frequency >= 8 && s.frequency < 13).reduce((acc, s) => acc + s.amplitude, 0);
    const beta = neuralSignals.filter(s => s.frequency >= 13 && s.frequency < 30).reduce((acc, s) => acc + s.amplitude, 0);
    const gamma = neuralSignals.filter(s => s.frequency >= 30).reduce((acc, s) => acc + s.amplitude, 0);

    return {
      deltaWaves: delta,
      thetaWaves: theta,
      alphaWaves: alpha,
      betaWaves: beta,
      gammaWaves: gamma
    };
  }, []);

  // Processus de calibration
  const startCalibration = useCallback(async () => {
    setIsCalibrating(true);
    setError(null);
    setSyncLevel(0);

    try {
      // Phase 1: Lecture de base (30 secondes simulées)
      for (let i = 0; i < 30; i++) {
        const signals = readNeuralSignals();
        await new Promise(resolve => setTimeout(resolve, 100)); // Simulation
        setSyncLevel(prev => Math.min(prev + 3.33, 100));
      }

      // Phase 2: Analyse des patterns
      const brainWaves = calculateBrainWaves(signals);
      
      // Phase 3: Synchronisation
      const calibration: CalibrationData = {
        alphaWaves: brainWaves.alphaWaves,
        betaWaves: brainWaves.betaWaves,
        thetaWaves: brainWaves.thetaWaves,
        gammaWaves: brainWaves.gammaWaves,
        syncLevel: 100
      };

      setCalibrationData(calibration);
      onSyncComplete?.(calibration);
    } catch (err) {
      setError('Erreur de calibration BCI');
    } finally {
      setIsCalibrating(false);
    }
  }, [readNeuralSignals, calculateBrainWaves, onSyncComplete]);

  // Mise à jour en temps réel des signaux
  useEffect(() => {
    if (!isCalibrating) return;

    const interval = setInterval(() => {
      readNeuralSignals();
    }, 100);

    return () => clearInterval(interval);
  }, [isCalibrating, readNeuralSignals]);

  return (
    <div className="neural-sync-deck p-6 bg-gradient-to-br from-purple-900 to-indigo-900 rounded-xl">
      <div className="header mb-6">
        <h3 className="text-2xl font-bold text-white flex items-center gap-3">
          <span className="text-3xl">🧠</span>
          Neural Sync Deck
        </h3>
        <p className="text-purple-200 mt-2">
          Device: {bciDeviceId} | Status: {isCalibrating ? 'Calibration...' : calibrationData ? 'Synchronized' : 'Ready'}
        </p>
      </div>

      {/* Visualisation des signaux */}
      <div className="signal-visualization mb-6">
        <div className="grid grid-cols-5 gap-2">
          {signals.slice(0, 10).map((signal, idx) => (
            <div key={idx} className="signal-bar bg-purple-800 rounded p-2">
              <div className="text-xs text-purple-300">{signal.channel}</div>
              <div 
                className="w-full bg-gradient-to-t from-blue-500 to-purple-500 rounded transition-all duration-100"
                style={{ height: `${Math.min(signal.amplitude, 100)}px` }}
              />
              <div className="text-xs text-purple-200 mt-1">{signal.frequency.toFixed(1)} Hz</div>
            </div>
          ))}
        </div>
      </div>

      {/* Niveau de synchronisation */}
      <div className="sync-level mb-6">
        <div className="flex justify-between text-purple-200 mb-2">
          <span>Sync Level</span>
          <span>{syncLevel.toFixed(0)}%</span>
        </div>
        <div className="w-full bg-purple-950 rounded-full h-4 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 h-full transition-all duration-300"
            style={{ width: `${syncLevel}%` }}
          />
        </div>
      </div>

      {/* Données de calibration */}
      {calibrationData && (
        <div className="calibration-data grid grid-cols-4 gap-4 mb-6">
          <div className="bg-purple-800/50 rounded-lg p-4 text-center">
            <div className="text-purple-300 text-sm">Alpha</div>
            <div className="text-2xl font-bold text-white">{calibrationData.alphaWaves.toFixed(0)}</div>
          </div>
          <div className="bg-purple-800/50 rounded-lg p-4 text-center">
            <div className="text-purple-300 text-sm">Beta</div>
            <div className="text-2xl font-bold text-white">{calibrationData.betaWaves.toFixed(0)}</div>
          </div>
          <div className="bg-purple-800/50 rounded-lg p-4 text-center">
            <div className="text-purple-300 text-sm">Theta</div>
            <div className="text-2xl font-bold text-white">{calibrationData.thetaWaves.toFixed(0)}</div>
          </div>
          <div className="bg-purple-800/50 rounded-lg p-4 text-center">
            <div className="text-purple-300 text-sm">Gamma</div>
            <div className="text-2xl font-bold text-white">{calibrationData.gammaWaves.toFixed(0)}</div>
          </div>
        </div>
      )}

      {/* Contrôles */}
      <div className="controls flex gap-4">
        <button
          onClick={startCalibration}
          disabled={isCalibrating}
          className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
            isCalibrating
              ? 'bg-purple-700 text-purple-300 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600'
          }`}
        >
          {isCalibrating ? 'Calibration en cours...' : 'Démarrer Calibration'}
        </button>
      </div>

      {/* Messages d'erreur */}
      {error && (
        <div className="error-message mt-4 p-4 bg-red-900/50 border border-red-500 rounded-lg text-red-200">
          {error}
        </div>
      )}
    </div>
  );
};

export default NeuralSyncDeck;
