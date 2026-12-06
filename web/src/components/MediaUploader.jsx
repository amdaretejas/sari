import { useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { thumb } from '../lib/cloudinary.js';
import { Button, ErrorNote } from './ui.jsx';

/**
 * Uploads straight from the browser to Cloudinary using a signature from our API,
 * so large photos never travel through the API server.
 */
async function uploadToCloudinary(file, resourceType) {
  const sig = await api('/api/upload/sign', { method: 'POST' });
  const form = new FormData();
  form.append('file', file);
  form.append('api_key', sig.apiKey);
  form.append('timestamp', sig.timestamp);
  form.append('signature', sig.signature);
  form.append('folder', sig.folder);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/${resourceType}/upload`, {
    method: 'POST', body: form,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message || 'Upload failed');
  return { url: data.secure_url, publicId: data.public_id };
}

const MAX_IMAGE_MB = 12;
const MAX_VIDEO_MB = 60;

export function ImageUploader({ images, onChange, slots }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const input = useRef(null);

  const pick = async e => {
    const files = [...e.target.files].slice(0, 10 - images.length);
    e.target.value = '';
    if (!files.length) return;

    const tooBig = files.find(f => f.size > MAX_IMAGE_MB * 1024 * 1024);
    if (tooBig) return setError(`"${tooBig.name}" is larger than ${MAX_IMAGE_MB} MB. Please use a smaller photo.`);

    setBusy(true); setError('');
    try {
      const uploaded = [];
      for (const f of files) uploaded.push(await uploadToCloudinary(f, 'image'));
      onChange([...images, ...uploaded]);
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  };

  const move = (i, dir) => {
    const next = [...images];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div>
      <ol className="grid grid-cols-3 sm:grid-cols-5 gap-3">
        {images.map((im, i) => (
          <li key={im.url} className="relative">
            <img src={thumb(im.url)} alt="" className="w-full aspect-[3/4] object-cover rounded-[6px] bg-sunk border border-border" />
            <span className="block text-[11px] text-muted mt-1 truncate">{slots[i] || `Photo ${i + 1}`}</span>
            <div className="absolute inset-x-0 bottom-7 flex justify-center gap-1">
              <SmallBtn onClick={() => move(i, -1)} disabled={i === 0} label="Move left">‹</SmallBtn>
              <SmallBtn onClick={() => onChange(images.filter((_, k) => k !== i))} label="Remove photo">×</SmallBtn>
              <SmallBtn onClick={() => move(i, 1)} disabled={i === images.length - 1} label="Move right">›</SmallBtn>
            </div>
          </li>
        ))}
        {images.length < 10 && (
          <li>
            <button type="button" onClick={() => input.current?.click()} disabled={busy}
              className="w-full aspect-[3/4] rounded-[6px] border-[1.5px] border-dashed border-border-strong
                         grid place-items-center text-sm text-muted hover:bg-sunk disabled:opacity-50">
              {busy ? 'Uploading…' : '+ Add photos'}
            </button>
          </li>
        )}
      </ol>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={pick} />
      {error && <div className="mt-3"><ErrorNote>{error}</ErrorNote></div>}
    </div>
  );
}

export function VideoUploader({ video, onChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const input = useRef(null);

  const pick = async e => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
      return setError(`Video must be under ${MAX_VIDEO_MB} MB. A 15 second clip is plenty.`);
    }
    setBusy(true); setError('');
    try {
      onChange(await uploadToCloudinary(file, 'video'));
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <div>
      {video?.url ? (
        <div className="flex items-center gap-3">
          <video src={video.url} className="w-28 aspect-[3/4] object-cover rounded-[6px] bg-ink" muted />
          <Button type="button" variant="secondary" size="sm" onClick={() => onChange(null)}>Remove video</Button>
        </div>
      ) : (
        <Button type="button" variant="secondary" onClick={() => input.current?.click()} loading={busy}>
          {busy ? 'Uploading…' : 'Add a short video'}
        </Button>
      )}
      <input ref={input} type="file" accept="video/*" hidden onChange={pick} />
      {error && <div className="mt-3"><ErrorNote>{error}</ErrorNote></div>}
    </div>
  );
}

const SmallBtn = ({ children, label, ...p }) => (
  <button type="button" aria-label={label} title={label}
    className="w-7 h-7 grid place-items-center rounded-full bg-surface-raised/95 border border-border
               text-sm disabled:opacity-30" {...p}>{children}</button>
);
