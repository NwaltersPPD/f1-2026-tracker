import { CALENDAR } from '../utils/data';
import WikiImage from './WikiImage';

export default function Calendar({ results, sprintResults, onSelectRace }) {
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div>
      <h2 style={styles.title}>2026 F1 Calendar</h2>
      <div style={styles.list}>
        {CALENDAR.map((race) => {
          const hasResult = !!results[race.id]?.length || !!sprintResults[race.id]?.length;
          const isPast = race.date < today;
          return (
            <div
              key={race.id}
              style={{ ...styles.row, ...(hasResult ? styles.rowDone : isPast ? styles.rowPast : {}) }}
              onClick={() => onSelectRace(race)}
            >
              <div style={styles.round}>R{race.round}</div>
              <div style={styles.flag}>{race.country}</div>

              <WikiImage
                wikiTitle={race.wikiTitle}
                style={styles.trackImg}
                fallback={<div style={{ ...styles.trackImg, background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#aaa' }}>No image</div>}
              />

              <div style={styles.info}>
                <div style={styles.raceName}>{race.name}</div>
                <div style={styles.circuit}>{race.circuit}</div>
              </div>
              <div style={styles.date}>{formatDate(race.date)}</div>
              {race.sprint && <span style={styles.sprintBadge}>Sprint</span>}
              <div style={styles.badge}>
                {hasResult
                  ? <span style={styles.badgeDone}>Results entered</span>
                  : isPast
                  ? <span style={styles.badgePast}>No results yet</span>
                  : <span style={styles.badgeUpcoming}>Upcoming</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function formatDate(dateStr) {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

const styles = {
  title: { margin: '0 0 20px', fontSize: 22, color: '#1a1a2e' },
  list: { display: 'flex', flexDirection: 'column', gap: 8 },
  row: {
    display: 'flex', alignItems: 'center', gap: 16, padding: '12px 18px',
    background: '#fff', borderRadius: 10, cursor: 'pointer',
    boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
    borderLeft: '4px solid #e5e7eb',
  },
  rowDone: { borderLeft: '4px solid #16a34a' },
  rowPast: { borderLeft: '4px solid #f59e0b' },
  round: { fontSize: 13, fontWeight: 700, color: '#888', minWidth: 28 },
  flag: { fontSize: 22 },
  trackImg: {
    width: 80, height: 52, objectFit: 'contain', borderRadius: 6,
    background: '#f8f8f8', flexShrink: 0,
  },
  info: { flex: 1 },
  raceName: { fontWeight: 600, fontSize: 15, color: '#1a1a2e' },
  circuit: { fontSize: 13, color: '#888', marginTop: 2 },
  date: { fontSize: 13, color: '#555', minWidth: 110, textAlign: 'right' },
  badge: { minWidth: 120, textAlign: 'right' },
  badgeDone: {
    background: '#dcfce7', color: '#16a34a', fontSize: 12,
    fontWeight: 600, padding: '3px 10px', borderRadius: 99,
  },
  badgePast: {
    background: '#fef3c7', color: '#d97706', fontSize: 12,
    fontWeight: 600, padding: '3px 10px', borderRadius: 99,
  },
  badgeUpcoming: {
    background: '#f0f0ff', color: '#4f46e5', fontSize: 12,
    fontWeight: 600, padding: '3px 10px', borderRadius: 99,
  },
  sprintBadge: {
    background: '#7c3aed', color: '#fff', fontSize: 11,
    fontWeight: 700, padding: '2px 8px', borderRadius: 99, letterSpacing: 0.5,
  },
};
