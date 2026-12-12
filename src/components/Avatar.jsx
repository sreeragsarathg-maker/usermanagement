import { getInitials } from '../utils/helpers';

function Avatar({ src, name, size = 'md' }) {
  const sizeClass = `avatar avatar-${size}`;

  if (src) {
    return (
      <img
        src={src}
        alt={`${name || 'User'} avatar`}
        className={`${sizeClass} avatar-img`}
      />
    );
  }

  return (
    <div className={`${sizeClass} avatar-fallback`} aria-label={name || 'User'}>
      {getInitials(name)}
    </div>
  );
}

export default Avatar;
