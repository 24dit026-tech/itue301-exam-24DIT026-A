import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  // Derived value during render (not stored in separate state)
  const numericWeight = Number(weightKg);
  const estimatedCharge =
    numericWeight > 0
      ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  useEffect(() => {
    async function loadHubs() {
      try {
        const res = await fetch(`${API_URL}/hubs`);
        const data = await res.json();
        if (res.ok && data.hubs?.length) {
          setHubs(data.hubs);
          const firstOperational = data.hubs.find((h) => h.isOperational) || data.hubs[0];
          setOriginHubId(firstOperational._id);
        }
      } catch {
        setError('Unable to load origin hubs.');
      }
    }
    loadHubs();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        const msg = data.errors ? data.errors.join(', ') : data.message;
        throw new Error(msg || 'Failed to book parcel');
      }

      setBookedTrackingId(data.parcel.trackingId);
      setDestinationCity('');
      setWeightKg('1');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card form-card">
      <h2>Book a Parcel</h2>

      {error && <div className="alert-error">{error}</div>}
      {bookedTrackingId && (
        <div className="alert-success">
          Parcel booked! Tracking ID: <strong>{bookedTrackingId}</strong>{' '}
          <Link to="/my-parcels">View My Parcels</Link>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="originHub">Origin Hub</label>
          <select
            id="originHub"
            value={originHubId}
            onChange={(e) => setOriginHubId(e.target.value)}
            required
          >
            {hubs.map((hub) => (
              <option key={hub._id} value={hub._id}>
                {hub.name} ({hub.city}){hub.isOperational ? '' : ' [Non-Operational]'}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="destinationCity">Destination City</label>
          <input
            id="destinationCity"
            type="text"
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            required
            placeholder="e.g., Mumbai"
          />
        </div>

        <div className="form-group">
          <label htmlFor="weightKg">Weight (kg)</label>
          <input
            id="weightKg"
            type="number"
            step="0.1"
            min="0.1"
            max="30"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="serviceType">Service Type</label>
          <select
            id="serviceType"
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
          >
            <option value="standard">Standard</option>
            <option value="express">Express (1.5x)</option>
          </select>
        </div>

        <div className="estimate-box">Estimated charge: ₹{estimatedCharge}</div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Booking...' : 'Book Parcel'}
        </button>
      </form>
    </div>
  );
}
