export interface SimulationCandidate {
  id: string;
  [key: string]: unknown;
}

export interface StrategyConfig {
  budget?: number;
  promises?: string[];
}

export interface SimulationInput {
  candidates: SimulationCandidate[];
  strategies?: Record<string, StrategyConfig>;
  voterSegmentBias?: unknown;
}

export function runElectionSimulation({ candidates, strategies }: SimulationInput) {
  const results = candidates.map((candidate) => {
    const strategy = strategies?.[candidate.id] || { budget: 1000, promises: [] };
    const baseScore = Math.random() * 50;
    const budgetWeight = ((strategy.budget ?? 1000) / 10000) * 20;
    const promiseWeight = (strategy.promises?.length || 0) * 2;

    return {
      ...candidate,
      votes: Math.floor(baseScore + budgetWeight + promiseWeight + Math.random() * 10),
    };
  });

  const totalVotes = results.reduce((acc, curr) => acc + curr.votes, 0);
  const finalResults = results
    .map((result) => ({
      ...result,
      percentage: totalVotes > 0 ? ((result.votes / totalVotes) * 100).toFixed(2) : 0,
    }))
    .sort((a, b) => b.votes - a.votes);

  return {
    timestamp: new Date().toISOString(),
    winner: finalResults[0],
    results: finalResults,
    totalVotes,
  };
}
