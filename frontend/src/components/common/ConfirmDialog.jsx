import { FiAlertTriangle } from 'react-icons/fi';

export default function ConfirmDialog({ isOpen, title, message, onConfirm, onCancel, confirmLabel = 'Delete', confirmClass = 'btn btn-danger' }) {
  if (!isOpen) return null;
  return (
    <div className="overlay" onClick={onCancel}>
      <div className="modal" style={{ padding: '1.5rem' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
          <div style={{ background: '#fee2e2', borderRadius: '50%', padding: '0.6rem', flexShrink: 0 }}>
            <FiAlertTriangle size={22} color="var(--danger)" />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--gray-900)', marginBottom: '0.375rem' }}>{title}</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>{message}</p>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
          <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          <button className={confirmClass} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
