export default function Spinner({ size = 'md', className = '' }) {
  const sizes = { sm: '1rem', md: '1.5rem', lg: '2.5rem', xl: '3.5rem' };
  const px = sizes[size] || sizes.md;
  return (
    <span
      className={className}
      style={{
        display: 'inline-block',
        width: px,
        height: px,
        border: `2px solid var(--gray-200)`,
        borderTopColor: 'var(--primary)',
        borderRadius: '50%',
        animation: 'spin .7s linear infinite',
      }}
    />
  );
}

// inject spin keyframe once
if (typeof document !== 'undefined' && !document.getElementById('spinner-kf')) {
  const s = document.createElement('style');
  s.id = 'spinner-kf';
  s.textContent = '@keyframes spin{to{transform:rotate(360deg)}}';
  document.head.appendChild(s);
}
