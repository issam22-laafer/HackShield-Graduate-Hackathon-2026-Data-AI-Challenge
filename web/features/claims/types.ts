// Shapes from contracts/claims-api.md. Keep in step with vericlaim/api.py.

export type Decision = 'covered' | 'not_covered' | 'undetermined';
export type Route = 'automatic' | 'human_review' | 'fraud_review';

export interface ClaimSummary {
  claim_id: string;
  title: string;
}

export interface Evidence {
  evidence_id: string;
  label: string;
  source_ref: string;
  excerpt: string;
}

export interface FraudSignal {
  label: string;
  detail: string;
  evidence_ids: string[];
}

export interface Analysis {
  claim_id: string;
  decision: Decision;
  route: Route;
  eligible_amount_eur: number | null;
  fraud_score: number | null;
  fraud_signals: FraudSignal[];
  explanation: string;
  citations: string[];
  evidence: Evidence[];
}

export interface PhotoFinding {
  evidence_id: string;
  claim: string;
  confidence: number;
  attributes: { damage_type: string; vehicle_part: string; box: [number, number, number, number] };
}

export interface PhotoAnalysis {
  claim_id: string;
  model: string;
  latency_ms: number;
  image: { width: number; height: number };
  findings: PhotoFinding[];
}

export interface QueueItem extends ClaimSummary {
  analysis: Analysis;
}
