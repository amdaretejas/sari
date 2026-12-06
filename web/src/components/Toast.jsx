import { useApp } from '../lib/store.jsx';

export default function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  return (
    <div key={toast.id} role="status"
      className="fixed left-1/2 -translate-x-1/2 bottom-24 md:bottom-8 z-50 px-5 py-3 rounded-full
                 bg-ink text-white text-[15px] shadow-[var(--shadow-sheet)] max-w-[92vw] text-center
                 motion-safe:animate-[toast-in_220ms_var(--ease-out)]">
      {toast.message}
    </div>
  );
}
