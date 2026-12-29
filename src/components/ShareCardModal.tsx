import { useEffect, useState } from 'react';
import { Download, Loader2, X } from 'lucide-react';
import { renderShareCardBlob, type ShareCardPayload } from '../lib/shareCard';
import { useI18n } from '../i18n';

interface ShareCardModalProps {
  open: boolean;
  onClose: () => void;
  payload: ShareCardPayload;
}

export function ShareCardModal({ open, onClose, payload }: ShareCardModalProps) {
  const { t } = useI18n();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let revoked = false;
    let objectUrl: string | null = null;

    setLoading(true);
    setError(null);
    renderShareCardBlob(payload)
      .then((nextBlob) => {
        if (revoked) return;
        objectUrl = URL.createObjectURL(nextBlob);
        setBlob(nextBlob);
        setPreviewUrl(objectUrl);
      })
      .catch((err) => {
        if (!revoked) setError(err instanceof Error ? err.message : 'Export failed');
      })
      .finally(() => {
        if (!revoked) setLoading(false);
      });

    return () => {
      revoked = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [open, payload]);

  if (!open) return null;

  const fileName = `openswiss-${payload.route?.id ?? 'point'}-9x16.png`;

  const handleDownload = () => {
    if (!previewUrl) return;
    const a = document.createElement('a');
    a.href = previewUrl;
    a.download = fileName;
    a.click();
  };

  const handleNativeShare = async () => {
    if (!blob || !navigator.share) return;
    const file = new File([blob], fileName, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: `OpenSwiss — ${payload.title}`,
        files: [file],
      });
    }
  };

  const canShareFiles =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111110]/35 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-card-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-lg border border-[#E3E3DC] bg-white p-5 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-start justify-between gap-4">
          <div>
            <h2 id="share-card-title" className="font-serif text-2xl text-[#111110]">
              {t.share.title}
            </h2>
            <p className="mt-0.5 text-xs text-[#5E5E58]">{t.share.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.drawer.close}
            className="rounded p-1 text-[#5E5E58] hover:bg-[#F7F7F5] hover:text-[#111110] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex aspect-[9/16] max-h-[54vh] w-full items-center justify-center overflow-hidden rounded-md border border-[#E3E3DC] bg-[#F7F7F5] mx-auto">
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin text-[#8A8A82]" />
          ) : error ? (
            <span className="px-4 text-center text-xs text-[#D52B1E]">{error}</span>
          ) : previewUrl ? (
            <img
              src={previewUrl}
              alt={`${payload.title} 9:16 telemetry card`}
              className="h-full w-full object-contain"
            />
          ) : null}
        </div>

        <div className="mt-4 flex items-center justify-end gap-2">
          {canShareFiles && blob && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="rounded-md border border-[#E3E3DC] bg-white px-3 py-1.5 text-xs font-medium text-[#111110] hover:bg-[#F7F7F5] cursor-pointer"
            >
              {t.share.shareBtn}
            </button>
          )}
          <button
            type="button"
            onClick={handleDownload}
            disabled={!previewUrl}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#111110] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#2A2A27] disabled:opacity-50 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            {t.share.download}
          </button>
        </div>
      </div>
    </div>
  );
}
