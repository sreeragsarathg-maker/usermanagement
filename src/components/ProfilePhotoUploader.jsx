import Avatar from './Avatar';
import { UploadIcon } from './Icons';

const MAX_IMAGE_SIZE_BYTES = 500 * 1024; // 500 KB limit for JSON Server storage

function ProfilePhotoUploader({
  src,
  name,
  inputId = 'profile-picture-input',
  error = '',
  onChange,
  onError,
}) {
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    onError?.('');
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      onError?.('Please select a valid image file (PNG, JPG, GIF, or WebP).');
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      onError?.('Image size must be 500 KB or less.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.onerror = () => {
      onError?.('Failed to read the selected image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    onError?.('');
    onChange('');
  };

  return (
    <div className="photo-upload-section">
      <Avatar src={src} name={name} size="lg" />
      <div className="photo-upload-controls">
        <label htmlFor={inputId} className="btn btn-primary btn-sm">
          <UploadIcon size={14} />
          <span>{src ? 'Change Photo' : 'Upload New Photo'}</span>
        </label>
        <input
          id={inputId}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="sr-only"
        />
        {src && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleRemovePhoto}
          >
            Remove Photo
          </button>
        )}
        <p className="help-text">PNG, JPG, GIF, or WebP up to 500 KB.</p>
        {error && <span className="field-error">{error}</span>}
      </div>
    </div>
  );
}

export default ProfilePhotoUploader;
