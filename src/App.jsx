import { useState, useEffect } from 'react';
import { loadResults, saveResults, loadSprintResults, saveSprintResults } from './utils/storage';
import { syncAllResults } from './utils/api';
import Calendar from './components/Calendar';
import ResultsForm from './components/ResultsForm';
import DriverStandings from './components/DriverStandings';
import ConstructorStandings from './components/ConstructorStandings';

const NAV = [
  { id: 'calendar',     label: 'Calendar',     icon: '🗓️' },
  { id: 'drivers',      label: 'Drivers',       icon: '🏎️' },
  { id: 'constructors', label: 'Constructors',  icon: '🏆' },
];

export default function App() {
  const [page, setPage] = useState('calendar');
  const [results, setResults] = useState(() => loadResults());
  const [sprintResults, setSprintResults] = useState(() => loadSprintResults());
  const [selectedRace, setSelectedRace] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState('');

  useEffect(() => { saveResults(results); }, [results]);
  useEffect(() => { saveSprintResults(sprintResults); }, [sprintResults]);

  function handleSaveResults(raceId, raceResults, sprintRes) {
    setResults({ ...results, [raceId]: raceResults });
    setSprintResults({ ...sprintResults, [raceId]: sprintRes });
    setSelectedRace(null);
  }

  async function handleSync() {
    setSyncing(true);
    setSyncStatus('Starting sync...');
    try {
      const { results: newResults, sprintResults: newSprints } = await syncAllResults((msg) => setSyncStatus(msg));
      setResults(newResults);
      setSprintResults(newSprints);
      const count = Object.values(newResults).filter((r) => r.length > 0).length;
      setSyncStatus(`Done — ${count} race${count !== 1 ? 's' : ''} synced`);
    } catch {
      setSyncStatus('Sync failed. Check your connection.');
    }
    setSyncing(false);
    setTimeout(() => setSyncStatus(''), 4000);
  }

  const racesEntered = Object.values(results).filter((r) => r.length > 0).length;

  return (
    <div style={styles.app}>
      <aside style={styles.sidebar}>
        <div style={styles.logo}>
          <div style={styles.logoF1}>F1</div>
          <div>
            <div style={styles.logoTitle}>2026 Season</div>
            <div style={styles.logoSub}>Results Tracker</div>
          </div>
        </div>
        <nav>
          {NAV.map((n) => (
            <button
              key={n.id}
              style={{ ...styles.navBtn, ...(page === n.id ? styles.navActive : {}) }}
              onClick={() => setPage(n.id)}
            >
              <span>{n.icon}</span>
              {n.label}
            </button>
          ))}
        </nav>
        <div style={styles.sidebarFooter}>
          <div style={styles.stat}>{racesEntered} / 22 races synced</div>
          <button style={{ ...styles.syncBtn, opacity: syncing ? 0.6 : 1 }} onClick={handleSync} disabled={syncing}>
            {syncing ? '⏳ Syncing...' : '🔄 Sync Results'}
          </button>
          {syncStatus && <div style={styles.syncStatus}>{syncStatus}</div>}
        </div>
      </aside>

      <main style={styles.main}>
        {page === 'calendar' && (
          <Calendar results={results} sprintResults={sprintResults} onSelectRace={setSelectedRace} />
        )}
        {page === 'drivers' && (
          <DriverStandings results={results} sprintResults={sprintResults} />
        )}
        {page === 'constructors' && (
          <ConstructorStandings results={results} sprintResults={sprintResults} />
        )}
      </main>

      {selectedRace && (
        <ResultsForm
          race={selectedRace}
          existingRace={results[selectedRace.id] || []}
          existingSprint={sprintResults[selectedRace.id] || []}
          onSave={(race, sprint) => handleSaveResults(selectedRace.id, race, sprint)}
          onClose={() => setSelectedRace(null)}
        />
      )}
    </div>
  );
}

const styles = {
  app: { display: 'flex', minHeight: '100vh', background: '#f4f5f9', fontFamily: 'system-ui, sans-serif' },
  sidebar: {
    width: 220, background: '#15151e', display: 'flex', flexDirection: 'column',
    padding: '24px 16px', position: 'fixed', top: 0, left: 0, bottom: 0,
  },
  logo: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 36, paddingLeft: 4 },
  logoF1: {
    background: '#e10600', color: '#fff', fontWeight: 900, fontSize: 18,
    padding: '4px 10px', borderRadius: 6, letterSpacing: 1,
  },
  logoTitle: { color: '#fff', fontWeight: 700, fontSize: 15, lineHeight: 1 },
  logoSub: { color: '#666680', fontSize: 12 },
  navBtn: {
    display: 'flex', alignItems: 'center', gap: 10, width: '100%',
    padding: '11px 14px', borderRadius: 9, border: 'none', background: 'transparent',
    color: '#9999bb', cursor: 'pointer', fontSize: 15, textAlign: 'left', marginBottom: 4,
  },
  navActive: { background: '#e10600', color: '#fff' },
  sidebarFooter: { marginTop: 'auto', paddingTop: 24, borderTop: '1px solid #2a2a40' },
  stat: { color: '#666680', fontSize: 12, marginBottom: 10 },
  syncBtn: {
    width: '100%', padding: '9px 0', background: '#e10600', color: '#fff',
    border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 700,
    fontSize: 13, marginBottom: 8,
  },
  syncStatus: { fontSize: 11, color: '#999', lineHeight: 1.4 },
  main: { marginLeft: 220, flex: 1, padding: 32, maxWidth: 1000 },
};
