import { useState, useEffect } from 'react';
import { DRIVERS, TEAMS, POINTS_MAP, SPRINT_POINTS_MAP } from '../utils/data';

const RACE_POSITIONS = Array.from({ length: 20 }, (_, i) => i + 1);
const SPRINT_POSITIONS = Array.from({ length: 8 }, (_, i) => i + 1);

function buildGrid(positions) {
  return positions.map((pos) => ({ position: pos, driverId: '', dnf: false }));
}

function gridToResults(grid, pointsMap) {
  return grid
    .filter((row) => row.driverId)
    .map((row) => ({
      driverId: row.driverId,
      position: row.position,
      points: row.dnf ? 0 : (pointsMap[row.position] || 0),
      dnf: row.dnf,
    }));
}

export default function ResultsForm({ race, existingRace, existingSprint, onSave, onClose }) {
  const [tab, setTab] = useState('race');
  const [raceGrid, setRaceGrid] = useState(() => buildGrid(RACE_POSITIONS));
  const [sprintGrid, setSprintGrid] = useState(() => buildGrid(SPRINT_POSITIONS));
  const [fastestLap, setFastestLap] = useState('');

  const teamMap = Object.fromEntries(TEAMS.map((t) => [t.id, t]));

  useEffect(() => {
    if (existingRace?.length) {
      const grid = buildGrid(RACE_POSITIONS);
      existingRace.forEach((r) => {
        const idx = grid.findIndex((row) => row.position === r.position);
        if (idx !== -1) grid[idx] = { position: r.position, driverId: r.driverId, dnf: r.dnf || false };
      });
      const fl = existingRace.find((r) => {
        const base = r.dnf ? 0 : (POINTS_MAP[r.position] || 0);
        return r.points === base + 1;
      });
      setFastestLap(fl?.driverId || '');
      setRaceGrid(grid);
    } else {
      setRaceGrid(buildGrid(RACE_POSITIONS));
      setFastestLap('');
    }
  }, [existingRace, race]);

  useEffect(() => {
    if (existingSprint?.length) {
      const grid = buildGrid(SPRINT_POSITIONS);
      existingSprint.forEach((r) => {
        const idx = grid.findIndex((row) => row.position === r.position);
        if (idx !== -1) grid[idx] = { position: r.position, driverId: r.driverId, dnf: r.dnf || false };
      });
      setSprintGrid(grid);
    } else {
      setSprintGrid(buildGrid(SPRINT_POSITIONS));
    }
  }, [existingSprint, race]);

  function setDriver(grid, setGrid, pos, driverId) {
    setGrid(grid.map((row) => row.position === pos ? { ...row, driverId } : row));
  }

  function toggleDNF(grid, setGrid, pos) {
    setGrid(grid.map((row) => row.position === pos ? { ...row, dnf: !row.dnf } : row));
  }

  function handleSave() {
    const raceResults = gridToResults(raceGrid, POINTS_MAP).map((r) => {
      if (fastestLap && r.driverId === fastestLap && !r.dnf && r.position <= 10) {
        return { ...r, points: r.points + 1 };
      }
      return r;
    });
    const sprintResults = race.sprint ? gridToResults(sprintGrid, SPRINT_POINTS_MAP) : [];
    onSave(raceResults, sprintResults);
  }

  function renderGrid(grid, setGrid, pointsMap, positions) {
    const usedIds = new Set(grid.filter((r) => r.driverId).map((r) => r.driverId));
    return (
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Pos</th>
            <th style={styles.th}>Driver</th>
            <th style={styles.th}>Team</th>
            <th style={styles.th}>Pts</th>
            <th style={styles.th}>DNF</th>
          </tr>
        </thead>
        <tbody>
          {grid.filter((row) => positions.includes(row.position)).map((row) => {
            const driver = DRIVERS.find((d) => d.id === row.driverId);
            const team = driver ? teamMap[driver.teamId] : null;
            const pts = row.dnf ? 0 : (pointsMap[row.position] || 0);
            return (
              <tr key={row.position} style={row.dnf ? styles.dnfRow : {}}>
                <td style={styles.td}>
                  <span style={{ ...styles.posBadge, ...(row.position <= 3 ? styles.podium : {}) }}>
                    {row.position}
                  </span>
                </td>
                <td style={styles.td}>
                  <select
                    style={styles.select}
                    value={row.driverId}
                    onChange={(e) => setDriver(grid, setGrid, row.position, e.target.value)}
                  >
                    <option value="">— Select —</option>
                    {DRIVERS.map((d) => (
                      <option key={d.id} value={d.id} disabled={usedIds.has(d.id) && d.id !== row.driverId}>
                        {d.number} {d.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td style={styles.td}>
                  {team && (
                    <span style={{ ...styles.teamTag, background: team.color + '22', color: team.color, borderColor: team.color + '55' }}>
                      {team.name}
                    </span>
                  )}
                </td>
                <td style={{ ...styles.td, fontWeight: 700 }}>{row.driverId ? pts : '—'}</td>
                <td style={styles.td}>
                  <input type="checkbox" checked={row.dnf} onChange={() => toggleDNF(grid, setGrid, row.position)}
                    disabled={!row.driverId} style={{ width: 16, height: 16, cursor: 'pointer' }} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  }

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <div>
            <div style={styles.round}>Round {race.round} {race.sprint ? '· Sprint Weekend' : ''}</div>
            <h2 style={styles.title}>{race.name}</h2>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        {race.sprint && (
          <div style={styles.tabs}>
            <button style={{ ...styles.tabBtn, ...(tab === 'race' ? styles.tabActive : {}) }} onClick={() => setTab('race')}>
              Race
            </button>
            <button style={{ ...styles.tabBtn, ...(tab === 'sprint' ? styles.tabActive : {}) }} onClick={() => setTab('sprint')}>
              Sprint
            </button>
          </div>
        )}

        <div style={styles.tableWrap}>
          {tab === 'race' && renderGrid(raceGrid, setRaceGrid, POINTS_MAP, RACE_POSITIONS)}
          {tab === 'sprint' && renderGrid(sprintGrid, setSprintGrid, SPRINT_POINTS_MAP, SPRINT_POSITIONS)}
        </div>

        {tab === 'race' && (
          <div style={styles.flRow}>
            <label style={styles.flLabel}>Fastest Lap (+1 pt if in top 10):</label>
            <select style={styles.select} value={fastestLap} onChange={(e) => setFastestLap(e.target.value)}>
              <option value="">None</option>
              {raceGrid.filter((r) => r.driverId && !r.dnf).map((r) => {
                const d = DRIVERS.find((d) => d.id === r.driverId);
                return d ? <option key={d.id} value={d.id}>{d.name}</option> : null;
              })}
            </select>
          </div>
        )}

        {tab === 'sprint' && (
          <div style={styles.flRow}>
            <span style={styles.flLabel}>Sprint points: 1st=8, 2nd=7, 3rd=6, 4th=5, 5th=4, 6th=3, 7th=2, 8th=1</span>
          </div>
        )}

        <div style={styles.footer}>
          <button style={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button style={styles.saveBtn} onClick={handleSave}>Save Results</button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
  },
  modal: {
    background: '#fff', borderRadius: 14, width: 680, maxHeight: '90vh',
    display: 'flex', flexDirection: 'column', boxShadow: '0 8px 40px rgba(0,0,0,0.25)',
  },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    padding: '20px 24px 16px', borderBottom: '1px solid #f0f0f0',
  },
  round: { fontSize: 12, fontWeight: 700, color: '#e10600', textTransform: 'uppercase', letterSpacing: 1 },
  title: { margin: '4px 0 0', fontSize: 20, color: '#1a1a2e' },
  closeBtn: { background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: '#999', padding: 4 },
  tabs: { display: 'flex', gap: 0, padding: '0 24px', borderBottom: '1px solid #f0f0f0' },
  tabBtn: {
    padding: '10px 24px', background: 'none', border: 'none', cursor: 'pointer',
    fontSize: 14, fontWeight: 600, color: '#888', borderBottom: '3px solid transparent',
  },
  tabActive: { color: '#e10600', borderBottom: '3px solid #e10600' },
  tableWrap: { overflowY: 'auto', flex: 1, padding: '0 24px' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 14 },
  th: {
    padding: '10px 8px', textAlign: 'left', fontSize: 12, fontWeight: 700,
    color: '#888', borderBottom: '1px solid #f0f0f0', textTransform: 'uppercase',
  },
  td: { padding: '6px 8px', borderBottom: '1px solid #f9f9f9', verticalAlign: 'middle' },
  dnfRow: { opacity: 0.5 },
  posBadge: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    width: 26, height: 26, borderRadius: '50%', background: '#f0f0f0',
    fontWeight: 700, fontSize: 13, color: '#555',
  },
  podium: { background: '#fef3c7', color: '#d97706' },
  select: { padding: '5px 8px', borderRadius: 6, border: '1px solid #ddd', fontSize: 13, background: '#fff', maxWidth: 200 },
  teamTag: { fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 99, border: '1px solid', whiteSpace: 'nowrap' },
  flRow: { display: 'flex', alignItems: 'center', gap: 12, padding: '12px 24px', borderTop: '1px solid #f0f0f0' },
  flLabel: { fontSize: 13, fontWeight: 600, color: '#555' },
  footer: { display: 'flex', gap: 12, justifyContent: 'flex-end', padding: '16px 24px', borderTop: '1px solid #f0f0f0' },
  cancelBtn: { padding: '9px 22px', borderRadius: 8, border: '1px solid #ddd', background: '#f5f5f5', cursor: 'pointer', fontSize: 14 },
  saveBtn: { padding: '9px 22px', borderRadius: 8, border: 'none', background: '#e10600', color: '#fff', cursor: 'pointer', fontSize: 14, fontWeight: 700 },
};
