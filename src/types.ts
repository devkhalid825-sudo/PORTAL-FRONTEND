export type UrgencyLevel = 'Critical' | 'High' | 'Medium' | 'Low';
export type ComplaintStatus = 'Pending' | 'In Progress' | 'Resolved' | 'Escalated';

export interface Complaint {
  id: string;
  trackingId: string;
  citizenName: string;
  cnic: string;
  phone: string;
  email: string;
  province: string;
  city: string;
  department: string;
  category: string;
  title: string;
  description: string;
  urgency: UrgencyLevel;
  status: ComplaintStatus;
  sentimentScore: number;
  predictedDays: number;
  predictedResolutionProb: number;
  resolutionDays: number | null;
  satisfactionRating: number | null;
  officerRemarks: string;
  aiConfidence: number;
  aiKeywords: string[];
  createdAt: string;
  resolvedAt: string | null;
}

export interface NeighborCase {
  trackingId: string;
  title: string;
  province: string;
  city: string;
  category: string;
  department: string;
  status: ComplaintStatus;
  resolutionDays: number | null;
  similarity: number;
}

export interface PredictionResult {
  ok?: boolean;
  mode?: string;
  corpusSize?: number;
  nlp: {
    tokenCount: number;
    cleanTokens: string[];
    removedStopwords: string[];
    languageDetected: string;
    tfidfTopTerms: { term: string; weight: number }[];
  };
  classification: {
    predictedCategory: string;
    suggestedDepartment: string;
    confidence: number;
    probabilities: { category: string; probability: number }[];
    topTriggerTerms: string[];
  };
  sentiment: {
    sentimentScore: number;
    sentimentLabel: string;
    detectedUrgency: UrgencyLevel;
    urgency: UrgencyLevel;
    urgencyScore: number;
    riskFactors: string[];
  };
  prediction: {
    effectiveCategory: string;
    effectiveDepartment: string;
    effectiveProvince: string;
    estimatedDays: number;
    confidenceInterval: [number, number];
    knnDays: number;
    regressionDays: number;
    resolutionProbability: number;
    escalationRisk: number;
    expectedSatisfaction: number;
    slaDeadlineDays: number;
    predictedOutcome: string;
    featureContributions: {
      feature: string;
      impactDays: number;
      direction: 'faster' | 'slower';
    }[];
  };
  nearestNeighbors: NeighborCase[];
}

export interface AnalyticsData {
  ok: boolean;
  mode: string;
  generatedAt: string;
  summary: {
    total: number;
    resolved: number;
    pending: number;
    inProgress: number;
    escalated: number;
    resolutionRate: number;
    avgResolutionDays: number;
    avgSatisfaction: number;
    avgSentiment: number;
  };
  monthlyTrends: {
    month: string;
    total: number;
    resolved: number;
    escalated: number;
    resolutionRate: number;
    avgDays: number;
  }[];
  categoryStats: {
    category: string;
    shortName: string;
    total: number;
    resolved: number;
    escalated: number;
    resolutionRate: number;
    avgDays: number;
  }[];
  provinceStats: {
    province: string;
    total: number;
    resolved: number;
    escalated: number;
    resolutionRate: number;
    avgDays: number;
  }[];
  urgencyStats: {
    urgency: UrgencyLevel;
    count: number;
    resolved: number;
    resolutionRate: number;
  }[];
  topKeywords: { term: string; count: number }[];
  kmeans: {
    k: number;
    iterations: number;
    points: {
      entity: string;
      volume: number;
      avgResolutionDays: number;
      resolutionRate: number;
      escalationRate: number;
      avgSatisfaction: number;
      clusterId: number;
      clusterLabel: string;
      clusterColor: string;
    }[];
  };
  associationRules: {
    antecedent: string[];
    consequent: string;
    support: number;
    confidence: number;
    lift: number;
    count: number;
  }[];
  modelEvaluation: {
    split: { trainSize: number; testSize: number; ratio: string };
    classifier: {
      algorithm: string;
      vocabSize: number;
      accuracy: number;
      macroPrecision: number;
      macroRecall: number;
      macroF1: number;
      perClass: {
        category: string;
        precision: number;
        recall: number;
        f1: number;
        support: number;
      }[];
      confusionMatrix: Record<string, Record<string, number>>;
    };
    regressor: {
      algorithm: string;
      evaluatedSamples: number;
      mae: number;
      rmse: number;
      within3DaysAccuracy: number;
    };
  } | null;
}

export interface HealthData {
  ok: boolean;
  service: string;
  timestamp: string;
  storage: {
    mode: 'supabase' | 'demo-memory' | 'demo-fallback';
    driver?: string;
    connected: boolean;
    count?: number;
    message: string;
    error?: string;
  };
}
