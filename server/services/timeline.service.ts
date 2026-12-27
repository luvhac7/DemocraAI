export interface TimelinePhase {
  phase: string;
  date: string;
}

export function getElectionTimeline(): TimelinePhase[] {
  return [
    { phase: "Voter Registration", date: "Month 1-3" },
    { phase: "Candidate Nomination", date: "Month 4" },
    { phase: "Campaign Period", date: "Month 5" },
    { phase: "Election Day", date: "End of Month 5" },
    { phase: "Result Declaration", date: "Month 6" },
  ];
}
