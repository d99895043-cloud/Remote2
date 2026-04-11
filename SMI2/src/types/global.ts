// ==============================================================================
// TYPES GLOBAUX - AETHOS SOCIAL CLOUD v6.0
// ==============================================================================

export interface AgentProfile {
  id: string;
  persona: PersonaConfig;
  reputation: number;
  capabilities: Capability[];
  status: AgentStatus;
  location?: { lat: number; lng: number };
  preferredAction?: PlatformActionType;
}

export interface PersonaConfig {
  name: string;
  tone: 'professional' | 'casual' | 'academic' | 'rebellious';
  expertise: string[];
  language: string;
  bio: string;
}

export type Capability = 'content_creation' | 'engagement' | 'analysis' | 'networking';
export type AgentStatus = 'idle' | 'active' | 'learning' | 'quarantined';

export interface CognitiveDecision {
  strategy: string;
  confidence: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  actions: ActionPlan[];
  timestamp: number;
}

export interface ActionPlan {
  type: 'post' | 'comment' | 'like' | 'share' | 'follow' | 'analyze';
  target: string;
  content?: string;
  schedule?: number;
}

export interface MemoryFragment {
  id: string;
  content: string;
  embedding?: number[];
  tags: string[];
  relevance: number;
  createdAt: number;
}

export interface EvolutionMetrics {
  generation: number;
  fitness: number;
  mutations: number;
  survivalRate: number;
}

// Types de résultat pour la gestion d'erreurs fonctionnelle
export type Result<T, E = Error> = Success<T> | Failure<E>;

export interface Success<T> {
  success: true;
  data: T;
}

export interface Failure<E = Error> {
  success: false;
  error: E;
}

// Helper functions
export function success<T>(data: T): Success<T> {
  return { success: true, data };
}

export function failure<E = Error>(error: E): Failure<E> {
  return { success: false, error };
}

// Types pour le domaine Cognitif
export interface IdeaContext {
  theme: string;
  themes?: string[]; // Support multi-thèmes
  audience: string[];
  targetAudience?: string[]; // Alias pour audience
  platform: string;
  tone: string;
  constraints: string[];
  type?: 'text' | 'image' | 'video' | 'audio' | 'general'; // Type de contenu
  tags?: string[]; // Tags pour le contenu
}

export interface CreativeOutput {
  id: string;
  type: 'text' | 'image' | 'video' | 'audio' | 'general';
  content: string;
  context: IdeaContext;
  quality: number;
  originality: number;
  feasibility?: number; // Faisabilité du concept (0-1)
  tags?: string[]; // Tags générés
}

export interface DecisionRoute {
  id: string;
  source: string;
  destination: string;
  priority: number;
  cognitiveLoad: number;
  action?: string; // Action à exécuter
  targetModule?: string; // Module cible
  parameters?: Record<string, unknown>; // Paramètres d'exécution
  timestamp?: number; // Timestamp de la décision
}

export interface CognitiveState {
  focus: number;
  creativity: number;
  logic: number;
  empathy: number;
  mode: 'analytical' | 'creative' | 'balanced';
}

export interface GuardianState {
  threatLevel: ThreatLevel;
  complianceStatus: ComplianceStatus;
  activeThreats: ThreatInfo[];
  lastAudit: number;
  activeDefenses?: string[]; // Défenses actives
}

export type ThreatLevel = 'none' | 'low' | 'medium' | 'high' | 'critical';

export type ComplianceStatusType = 'compliant' | 'non-compliant' | 'pending' | 'review';

export type AethosEventType = 'action' | 'decision' | 'threat' | 'evolution' | 'swarm_action';

export interface ComplianceStatus {
  rgpd: boolean;
  ccpa: boolean;
  ethical: boolean;
  issues: string[];
  status?: ComplianceStatusType; // Statut global
}

export interface ThreatInfo {
  id: string;
  type: string;
  severity: number;
  source: string;
  timestamp: number;
}

export interface AethosEvent {
  id: string;
  type: AethosEventType;
  data: unknown;
  timestamp: number;
  agentId?: string;
}

// Types pour Ghost Swarm
export interface PlatformAction {
  type: PlatformActionType;
  platform: string;
  content?: string;
  target?: string;
  scheduled?: number;
}

export type PlatformActionTypeExtended = PlatformActionType | 'reel' | 'short' | 'live' | 'comment' | 'share' | 'save' | 'unfollow' | 'like' | 'message' | 'thread' | 'space' | 'article' | 'newsletter';

export interface EngagementMetrics {
  likes: number;
  comments: number;
  shares: number;
  views: number;
  engagementRate: number;
  reach?: number; // Portée du contenu
  impressions?: number; // Impressions
  saves?: number;
  timestamp?: number;
}

// Type pour SimulationResult
export interface SimulationResult {
  strategy: string;
  outcome: string;
  confidence: number;
  risk: number;
  type: 'monte-carlo' | 'genetic' | 'neural';
  category?: 'general' | 'technical' | 'artistic' | 'strategic'; // Catégorie de simulation
}

// Types pour les adaptateurs de plateforme
export type PlatformActionType = 'post' | 'comment' | 'like' | 'share' | 'follow' | 'publish' | 'story' | 'reel' | 'short' | 'live' | 'save' | 'unfollow' | 'message' | 'thread' | 'space' | 'article' | 'newsletter';

export interface PlatformAdapterConfig {
  platform: string;
  apiKey?: string;
  apiSecret?: string;
  rateLimit?: number;
}

// Types pour Modules v6 - Consciousness Market
export interface Concept {
  id: string;
  name: string;
  description: string;
  value: number;
  creator: string;
}

export interface Order {
  id: string;
  conceptId: string;
  userId?: string;
  type: 'buy' | 'sell';
  amount: number;
  quantity: number;
  remainingQty?: number;
  price: number;
  timestamp: number;
}

export interface Trade {
  id: string;
  buyerId: string;
  sellerId: string;
  conceptId: string;
  amount: number;
  quantity: number;
  price: number;
  timestamp: number;
}

// Types pour Modules v6 - Dark Social
export interface Signal {
  id: string;
  source: string;
  strength: number;
  frequency: number;
  type?: string;
  timestamp?: number;
  metadata: Record<string, unknown>;
}

export interface Channel {
  id: string;
  name: string;
  type: 'public' | 'private' | 'encrypted';
  participants: number;
  activityLevel: number;
}

// Types pour Modules v6 - Temporal Destiny
export interface Decision {
  id: string;
  options: string[];
  selectedOption?: string;
  consequences: string[];
  probability: number;
}

export interface Context {
  scenario: string;
  variables: Record<string, unknown>;
  constraints: string[];
  timeline: number;
  timestamp?: number;
}
