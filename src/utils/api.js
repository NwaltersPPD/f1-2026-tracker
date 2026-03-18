import { CALENDAR } from './data';

const BASE = 'https://api.jolpi.ca/ergast/f1/2026';

// Map Jolpi constructor names to our team IDs
const CONSTRUCTOR_MAP = {
  'Mercedes':       'mercedes',
  'Ferrari':        'ferrari',
  'McLaren':        'mclaren',
  'Red Bull':       'redbull',
  'Aston Martin':   'astonmartin',
  'Alpine F1 Team': 'alpine',
  'Williams':       'williams',
  'Haas F1 Team':   'haas',
  'RB F1 Team':     'rb',
  'Audi':           'audi',
  'Cadillac':       'cadillac',
};

function parseResults(apiResults) {
  return apiResults.map((r) => ({
    driverId: r.Driver.code,
    position: parseInt(r.position),
    points: parseFloat(r.points),
    dnf: r.status !== 'Finished' && !r.status.startsWith('+'),
  }));
}

async function fetchRound(round, type = 'results') {
  const res = await fetch(`${BASE}/${round}/${type}.json`);
  if (!res.ok) return null;
  const data = await res.json();
  const races = data?.MRData?.RaceTable?.Races;
  if (!races?.length) return null;
  const key = type === 'sprint' ? 'SprintResults' : 'Results';
  return races[0][key] ? parseResults(races[0][key]) : null;
}

export async function syncAllResults(onProgress) {
  const today = new Date().toISOString().slice(0, 10);
  const completedRaces = CALENDAR.filter((r) => r.date <= today);

  const allResults = {};
  const allSprintResults = {};

  for (const race of completedRaces) {
    onProgress?.(`Fetching Round ${race.round}: ${race.name}...`);
    const raceResults = await fetchRound(race.round, 'results');
    if (raceResults) allResults[race.id] = raceResults;

    if (race.sprint) {
      const sprintRes = await fetchRound(race.round, 'sprint');
      if (sprintRes) allSprintResults[race.id] = sprintRes;
    }
  }

  return { results: allResults, sprintResults: allSprintResults };
}
