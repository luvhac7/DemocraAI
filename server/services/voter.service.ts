export interface VoterInfoResponse {
  steps: string[];
  documents: string[];
}

export function getVoterGuidance(): VoterInfoResponse {
  return {
    steps: [
      "Check voter registration status",
      "Obtain National ID or Voter ID card",
      "Locate nearest polling booth",
      "Know your candidates and their visions",
      "Vote on election day",
    ],
    documents: [
      "Government ID (Passport/National ID)",
      "Proof of Residence",
      "Voter Registration Card",
    ],
  };
}
