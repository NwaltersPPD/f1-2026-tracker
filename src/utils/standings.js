import { DRIVERS, TEAMS } from './data';

export function calcDriverStandings(results, sprintResults) {
  const totals = {};
  DRIVERS.forEach((d) => { totals[d.id] = 0; });

  Object.values(results).forEach((raceResults) => {
    raceResults.forEach(({ driverId, points }) => {
      if (totals[driverId] !== undefined) totals[driverId] += points;
    });
  });

  Object.values(sprintResults).forEach((sprintRaceResults) => {
    sprintRaceResults.forEach(({ driverId, points }) => {
      if (totals[driverId] !== undefined) totals[driverId] += points;
    });
  });

  return DRIVERS
    .map((d) => ({ ...d, points: totals[d.id] || 0 }))
    .sort((a, b) => b.points - a.points);
}

export function calcConstructorStandings(results, sprintResults) {
  const totals = {};
  TEAMS.forEach((t) => { totals[t.id] = 0; });

  const driverTeam = Object.fromEntries(DRIVERS.map((d) => [d.id, d.teamId]));

  Object.values(results).forEach((raceResults) => {
    raceResults.forEach(({ driverId, points }) => {
      const teamId = driverTeam[driverId];
      if (teamId && totals[teamId] !== undefined) totals[teamId] += points;
    });
  });

  Object.values(sprintResults).forEach((sprintRaceResults) => {
    sprintRaceResults.forEach(({ driverId, points }) => {
      const teamId = driverTeam[driverId];
      if (teamId && totals[teamId] !== undefined) totals[teamId] += points;
    });
  });

  return TEAMS
    .map((t) => ({ ...t, points: totals[t.id] || 0 }))
    .sort((a, b) => b.points - a.points);
}
