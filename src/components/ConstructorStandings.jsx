import { calcConstructorStandings } from '../utils/standings';

export default function ConstructorStandings({ results, sprintResults }) {
  const standings = calcConstructorStandings(results, sprintResults);
  const leader = standings[0]?.points || 0;
  const max = leader || 1;

  return (
    <div>
      <h2 style={styles.title}>Constructor Championship</h2>
      <div style={styles.list}>
        {standings.map((team, i) => {
          const gap = leader - team.points;
          const pct = (team.points / max) * 100;
          return (
            <div key={team.id} style={styles.card}>
              <div style={styles.cardHeader}>
                <span style={{ ...styles.pos, ...(i < 3 ? styles.podiumPos[i] : {}) }}>{i + 1}</span>
                <div style={{ ...styles.colorBar, background: team.color }} />
                <span style={styles.teamName}>{team.name}</span>
                <span style={styles.points}>{team.points} pts</span>
                <span style={styles.gap}>{gap > 0 ? `-${gap}` : '—'}</span>
              </div>
              <div style={styles.track}>
                <div style={{ ...styles.fill, width: `${pct}%`, background: team.color }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  title: { margin: '0 0 20px', fontSize: 22, color: '#1a1a2e' },
  list: { display: 'flex', flexDirection: 'column', gap: 10 },
  card: { background: '#fff', borderRadius: 10, padding: '16px 20px', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' },
  cardHeader: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 },
  pos: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    width: 28, height: 28, borderRadius: '50%', background: '#f0f0f0',
    fontWeight: 700, fontSize: 13, color: '#555', flexShrink: 0,
  },
  podiumPos: [
    { background: '#FFD700', color: '#000' },
    { background: '#C0C0C0', color: '#000' },
    { background: '#CD7F32', color: '#fff' },
  ],
  colorBar: { width: 4, height: 28, borderRadius: 99, flexShrink: 0 },
  teamName: { flex: 1, fontWeight: 600, fontSize: 15, color: '#1a1a2e' },
  points: { fontWeight: 700, fontSize: 17, color: '#1a1a2e', minWidth: 70, textAlign: 'right' },
  gap: { fontSize: 13, color: '#888', minWidth: 50, textAlign: 'right' },
  track: { background: '#f0f0f0', borderRadius: 99, height: 6, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 99, transition: 'width 0.4s' },
};
