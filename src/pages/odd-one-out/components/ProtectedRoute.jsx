import { Navigate } from 'react-router-dom';
import { useState } from 'react';

import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isReady, loading, error, needsUpsert, upsertIdentity } = useAuth();
  const [form, setForm] = useState({
    rider_id: '',
    which_app: '',
    event_id: '',
    department_id: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  if (loading) {
    return (
      <div className="container py-5">
        <div className="app-surface p-4">
          <div className="text-muted-2">Loading player identity from backend...</div>
        </div>
      </div>
    );
  }

  if (needsUpsert) {
    return (
      <div className="container py-5">
        <div className="app-surface p-4">
          <div className="h5 mb-3">Create / Update Player Identity</div>

          {error ? <div className="alert alert-warning py-2">{error}</div> : null}
          {submitError ? <div className="alert alert-danger py-2">{submitError}</div> : null}

          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label className="form-label">Rider ID (7 digits)</label>
              <input
                className="form-control"
                value={form.rider_id}
                onChange={(e) => setForm((s) => ({ ...s, rider_id: e.target.value }))}
                placeholder="1234567"
                inputMode="numeric"
              />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label">Which App</label>
              <input
                className="form-control"
                value={form.which_app}
                onChange={(e) => setForm((s) => ({ ...s, which_app: e.target.value }))}
                placeholder="odd_one_out"
              />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label">Event ID</label>
              <input
                className="form-control"
                value={form.event_id}
                onChange={(e) => setForm((s) => ({ ...s, event_id: e.target.value }))}
                placeholder="event_001"
              />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label">Department ID</label>
              <input
                className="form-control"
                value={form.department_id}
                onChange={(e) => setForm((s) => ({ ...s, department_id: e.target.value }))}
                placeholder="dept_001"
              />
            </div>
            <div className="col-12">
              <button
                className="btn btn-primary"
                disabled={submitting}
                onClick={async () => {
                  try {
                    setSubmitting(true);
                    setSubmitError('');
                    await upsertIdentity({
                      riderId: form.rider_id,
                      whichApp: form.which_app,
                      eventId: form.event_id,
                      departmentId: form.department_id,
                    });
                  } catch (e) {
                    setSubmitError(e?.message || 'Failed to upsert identity');
                  } finally {
                    setSubmitting(false);
                  }
                }}
              >
                {submitting ? 'Saving...' : 'Upsert Identity'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="app-surface p-4">
          <div className="alert alert-danger mb-0">{error}</div>
        </div>
      </div>
    );
  }
  if (!isReady) return <Navigate to="/" replace />;
  return children;
}
