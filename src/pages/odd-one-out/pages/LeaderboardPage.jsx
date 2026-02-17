import { useEffect, useState } from 'react';

import { gameApi } from '../../odd-one-out/api/gameApi';

export default function LeaderboardPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await gameApi.getLeaderboardTop(10);
      setRows(data.top || []);
    } catch (e) {
      setError(e.message || 'Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="container">
      <div className="row justify-content-center">
        <div className="col-12 col-lg-10">
          <div className="app-overlay p-4 p-md-5">
            <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
              <h1 className="h3 mb-0 app-section-title">Leaderboard</h1>
              <div className="text-muted-2" style={{ fontSize: 13 }}>
                Top scores across players
              </div>
            </div>

            {loading ? <div className="text-muted-2">Loading...</div> : null}
            {error ? <div className="alert alert-danger py-2">{error}</div> : null}

            {!loading ? (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th style={{ width: 80 }}>Rank</th>
                      <th>Rider ID</th>
                      <th style={{ width: 140 }} className="text-end">
                        Score
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, idx) => (
                      <tr key={`${r.rider_id}-${idx}`}>
                        <td>{idx + 1}</td>
                        <td className="font-monospace">{r.rider_id || '-'}</td>
                        <td className="text-end fw-semibold">{r.score}</td>
                      </tr>
                    ))}
                    {!rows.length ? (
                      <tr>
                        <td colSpan={3} className="text-center text-muted-2 py-4">
                          No leaderboard entries yet.
                        </td>
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}