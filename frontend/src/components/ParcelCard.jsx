const STATUS_COLORS = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#9333ea',
  delivered: '#16a34a',
  cancelled: '#6b7280',
};

/**
 * Presentational card displaying a single parcel's details.
 */
export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeColor = STATUS_COLORS[status] || '#6b7280';

  return (
    <div className="parcel-card">
      <div className="parcel-card-top">
        <span className="tracking-id">{trackingId}</span>
        <span className="status-pill" style={{ backgroundColor: badgeColor }}>
          {status}
        </span>
      </div>

      <p className="parcel-detail">
        <strong>Destination:</strong> {destinationCity}
      </p>
      <p className="parcel-detail">
        <strong>Weight:</strong> {weightKg} kg
      </p>
      <p className="parcel-detail">
        <strong>Service:</strong> {serviceType}
        {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
      </p>
      <p className="parcel-detail">
        <strong>Charge:</strong> ₹{charge}
      </p>

      {status === 'booked' && (
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onCancel(trackingId)}
        >
          Cancel
        </button>
      )}
    </div>
  );
}
