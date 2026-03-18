import { TEAMS } from '../utils/data';
import { calcDriverStandings } from '../utils/standings';

export default function DriverStandings({ results, sprintResults }) {
  const standings = calcDriverStandings(results, sprintResults);
  const teamMap = Object.fromEntries(TEAMS.map((t) => [t.id, t]));
  const leader = standings[0]?.points || 0;

  return (
    <div>
      <h2 style={styles.title}>Driver Championship</h2>
      <div style={styles.card}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Pos</th>
              <th style={styles.th}>Driver</th>
              <th style={styles.th}>Team</th>
              <th style={styles.th}>Points</th>
              <th style={styles.th}>Gap</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((driver, i) => {
              const team = teamMap[driver.teamId];
              const gap = leader - driver.points;
              const initials = driver.name.split(' ').map((n) => n[0]).join('');
              return (
                <tr key={driver.id} style={i % 2 === 0 ? styles.rowEven : {}}>
                  <td style={styles.td}>
                    <span style={{ ...styles.pos, ...(i < 3 ? styles.podiumPos[i] : {}) }}>
                      {i + 1}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <div style={styles.driverCell}>
                      {driver.photoUrl ? (
                        <img
                          src={driver.photoUrl}
                          alt={driver.name}
                          style={styles.photo}
                          onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                        />
                      ) : null}
                      <div style={{ ...styles.photo, background: team ? team.color + '33' : '#f0f0f0', display: driver.photoUrl ? 'none' : 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, color: team?.color || '#888' }}>
                        {initials}
                      </div>
                      <div>
                        <div style={styles.driverName}>{driver.name}</div>
                        <div style={styles.driverNum}>#{driver.number}</div>
                      </div>
                    </div>
                  </td>
                  <td style={styles.td}>
                    {team && (
                      <span style={{ ...styles.teamTag, background: team.color + '22', color: team.color, borderColor: team.color + '55' }}>
                        {team.name}
                      </span>
                    )}
                  </td>
                  <td style={{ ...styles.td, fontWeight: 700, fontSize: 17, color: i === 0 ? '#e10600' : '#1a1a2e' }}>
                    {driver.points}
                  </td>
                  <td style={{ ...styles.td, color: '#888', fontSize: 13 }}>
                    {gap > 0 ? `-${gap}` : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  title: { margin: '0 0 20px', fontSize: 22, color: '#1a1a2e' },
  card: { background: '#fff', borderRadius: 10, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 14 },
  th: {
    padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700,
    color: '#888', background: '#f9f9f9', borderBottom: '1px solid #f0f0f0',
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  td: { padding: '10px 16px', borderBottom: '1px solid #f9f9f9', verticalAlign: 'middle' },
  rowEven: { background: '#fafafa' },
  pos: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    width: 28, height: 28, borderRadius: '50%', background: '#f0f0f0',
    fontWeight: 700, fontSize: 13, color: '#555',
  },
  podiumPos: [
    { background: '#FFD700', color: '#000' },
    { background: '#C0C0C0', color: '#000' },
    { background: '#CD7F32', color: '#fff' },
  ],
  driverCell: { display: 'flex', alignItems: 'center', gap: 12 },
  photo: {
    width: 44, height: 44, borderRadius: '50%', objectFit: 'cover',
    flexShrink: 0, border: '2px solid #f0f0f0',
  },
  driverName: { fontWeight: 600, color: '#1a1a2e' },
  driverNum: { fontSize: 12, color: '#aaa' },
  teamTag: {
    fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 99,
    border: '1px solid', whiteSpace: 'nowrap',
  },
};
