import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;
const STATUS_FLOW = ['in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel() {
  const { role, token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [loadingHubs, setLoadingHubs] = useState(true);

  useEffect(() => {
    async function loadHubs() {
      try {
        const res = await fetch(`${API_URL}/hubs`);
        const data = await res.json();
        if (res.ok) {
          setHubs(data.hubs || []);
        }
      } catch {
        setError('Unable to load hubs.');
      } finally {
        setLoadingHubs(false);
      }
    }
    if (role === 'agent') {
      loadHubs();
    }
  }, [role]);

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  async function handleStatusUpdate(e) {
    e.preventDefault();
    setFeedback('');
    setError('');
    try {
      const res = await fetch(`${API_URL}/parcels/${parcelId.trim()}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Status update failed');
      }
      setFeedback(`Updated parcel ${data.parcel.trackingId} to "${data.parcel.status}".`);
      setParcelId('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggleHub(hubId) {
    setFeedback('');
    setError('');
    try {
      const res = await fetch(`${API_URL}/hubs/${hubId}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Hub toggle failed');
      }
      setHubs((prev) => prev.map((h) => (h._id === hubId ? data.hub : h)));
      setFeedback(`Hub "${data.hub.name}" is now ${data.hub.isOperational ? 'Operational' : 'Offline'}.`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div className="card">
        <h2>Agent Panel — Parcel Status Updates</h2>
        <p style={{ color: '#475569' }}>
          Advance a parcel step-by-step (booked → in-transit → out-for-delivery → delivered).
        </p>

        {error && <div className="alert-error">{error}</div>}
        {feedback && <div className="alert-success">{feedback}</div>}

        <form onSubmit={handleStatusUpdate}>
          <div className="form-group">
            <label htmlFor="parcelId">Parcel MongoDB ID</label>
            <input
              id="parcelId"
              type="text"
              value={parcelId}
              onChange={(e) => setParcelId(e.target.value)}
              placeholder="Paste parcel _id"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="nextStatus">Next Status</label>
            <select
              id="nextStatus"
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
            >
              {STATUS_FLOW.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn btn-primary">
            Update Parcel Status
          </button>
        </form>
      </div>

      <div className="card">
        <h3>Hub Operational Controls</h3>
        {loadingHubs ? (
          <p>Loading hubs...</p>
        ) : (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {hubs.map((hub) => (
              <div
                key={hub._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: '1px solid #e2e8f0',
                  paddingBottom: '0.5rem',
                }}
              >
                <span>
                  <strong>{hub.name}</strong> ({hub.city} - {hub.pincode}) —{' '}
                  {hub.isOperational ? 'Operational' : 'Offline'}
                </span>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => handleToggleHub(hub._id)}
                >
                  Toggle Status
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
