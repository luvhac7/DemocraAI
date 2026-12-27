const NEWS_KEYWORDS = [
  "EVM capturing",
  "MCC violation",
  "BJP campaign",
  "Congress rally",
  "Voter intimidation",
];

const NEWS_SOURCES = ["ANI", "NDTV", "Times of India", "ECI Bulletin"];
const CITIES = ["Bhopal", "Lucknow", "Bangalore", "Patna"];

export function refreshIntelligenceFeed() {
  const keyword = NEWS_KEYWORDS[Math.floor(Math.random() * NEWS_KEYWORDS.length)];
  const source = NEWS_SOURCES[Math.floor(Math.random() * NEWS_SOURCES.length)];
  const city = CITIES[Math.floor(Math.random() * CITIES.length)];

  return {
    success: true,
    processed: {
      headline: `${keyword} reported in ${city}`,
      source,
      timestamp: new Date().toISOString(),
    },
    message: "Syncing with ECI fairness monitor...",
  };
}
