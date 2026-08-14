import React, { useState, useEffect } from 'react';
import { getLeaderboardByCountry } from '../services/tetrio.js';

function rankClass(i) {
  if (i === 0) return 'n1';
  if (i === 1) return 'n2';
  if (i === 2) return 'n3';
  return 'n';
}

function formatRank(rank) {
  if (!rank || rank === 'z') return 'UNRANKED';
  return rank.toUpperCase();
}

export default function StatsTable({ initialLeague = [], initialXp = [] }) {
  const [activeTab, setActiveTab] = useState('league'); // 'league' o 'xp'
  const [leagueData, setLeagueData] = useState(initialLeague);
  const [xpData, setXpData] = useState(initialXp);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function updateCurrentTab() {
      const currentData = activeTab === 'league' ? leagueData : xpData;
      if (currentData && currentData.length > 0) {
        return;
      }

      setLoading(true);
      try {
        const entries = await getLeaderboardByCountry(activeTab, 'CO', 10);
        if (isMounted && entries && entries.length > 0) {
          if (activeTab === 'league') setLeagueData(entries);
          else setXpData(entries);
        }
      } catch (err) {
        console.error('Error re-fetching leaderboard:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    updateCurrentTab();

    return () => {
      isMounted = false;
    };
  }, [activeTab]);

  const players = activeTab === 'league' ? leagueData : xpData;

  return (
    <>
      <div className="tabs" role="tablist">
        <button
          className={`tab ${activeTab === 'league' ? 'active' : ''}`}
          onClick={() => setActiveTab('league')}
        >
          Tetra League (Top 10 CO)
        </button>
        <button
          className={`tab ${activeTab === 'xp' ? 'active' : ''}`}
          onClick={() => setActiveTab('xp')}
        >
          XP (Top 10 CO)
        </button>
      </div>

      {/* TABLA PRINCIPAL DE CLASIFICACIÓN */}
      <div className="board">
        {loading && players.length === 0 ? (
          <div style={{ padding: '36px', textAlign: 'center', fontFamily: 'JetBrains Mono, monospace' }}>
            ⏳ Cargando Top 10 de Colombia desde TETR.IO...
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Jugador</th>
                <th>Rango</th>
                <th>{activeTab === 'xp' ? 'XP' : 'TR'}</th>
                <th>PPS</th>
                <th>APM</th>
                <th>VS Score</th>
                <th>Victorias</th>
              </tr>
            </thead>
            <tbody>
              {players.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '24px' }}>
                    No hay datos disponibles en esta categoría.
                  </td>
                </tr>
              ) : (
                players.map((item, i) => {
                  const league = item.league || {};

                  const gamesWon = typeof league.gameswon === 'number' && league.gameswon >= 0
                    ? league.gameswon
                    : (typeof item.gameswon === 'number' && item.gameswon >= 0 ? item.gameswon : null);

                  const gamesPlayed = typeof league.gamesplayed === 'number' && league.gamesplayed >= 0
                    ? league.gamesplayed
                    : (typeof item.gamesplayed === 'number' && item.gamesplayed >= 0 ? item.gamesplayed : null);

                  let winRateStr = '—';
                  if (gamesWon !== null && gamesPlayed !== null && gamesPlayed > 0) {
                    const pct = ((gamesWon / gamesPlayed) * 100).toFixed(1);
                    winRateStr = `${pct}% (${gamesWon}/${gamesPlayed})`;
                  }

                  let mainMetric = '—';
                  if (activeTab === 'league') {
                    mainMetric = league.tr ? Math.round(league.tr).toLocaleString() : (item.tr ? Math.round(item.tr).toLocaleString() : '—');
                  } else if (activeTab === 'xp') {
                    mainMetric = item.xp ? Math.round(item.xp).toLocaleString() : '—';
                  }

                  return (
                    <tr key={item._id || item.username || i}>
                      <td>
                        <span className={`rank ${rankClass(i)}`}>{i + 1}</span>
                      </td>
                      <td className="player">
                        <a
                          href={`https://ch.tetr.io/u/${item.username}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ textDecoration: 'underline', color: 'var(--ink)', fontWeight: 700 }}
                        >
                          {item.username}
                        </a>
                        {item.supporter && (
                          <span style={{ marginLeft: '6px', fontSize: '11px', color: 'var(--red)' }} title="TETR.IO Supporter">
                            🌟
                          </span>
                        )}
                      </td>
                      <td>
                        <span style={{
                          fontFamily: 'JetBrains Mono, monospace',
                          fontWeight: '800',
                          color: (league.rank || item.rank) && (league.rank || item.rank) !== 'z' ? 'var(--red)' : '#8a8275'
                        }}>
                          {formatRank(league.rank || item.rank)}
                        </span>
                      </td>
                      <td style={{ fontWeight: '700' }}>{mainMetric}</td>
                      <td>{(league.pps || item.pps) ? Number(league.pps || item.pps).toFixed(2) : '—'}</td>
                      <td>{(league.apm || item.apm) ? Number(league.apm || item.apm).toFixed(1) : '—'}</td>
                      <td>{(league.vs || item.vs) ? Number(league.vs || item.vs).toFixed(1) : '—'}</td>
                      <td>{winRateStr}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
