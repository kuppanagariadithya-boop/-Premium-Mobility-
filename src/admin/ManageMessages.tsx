import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { CheckCircle2 } from 'lucide-react';
import { bookingService } from '../services/bookingService';
import type { ContactMessage } from '../types';
import { formatReadableDate } from '../utils/format';

export function ManageMessages() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMessages = () => {
    setLoading(true);
    bookingService
      .adminMessages()
      .then((res) => setMessages(res.messages))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const markReviewed = async (id: string) => {
    try {
      await bookingService.adminUpdateMessageStatus(id, 'Reviewed');
      toast.success('Inquiry marked as reviewed.');
      loadMessages();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Action failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF6B35]">
          Customer Inquiries
        </p>
        <h1 className="font-display text-3xl font-bold text-white mt-1">Contact Messages</h1>
      </div>

      {loading ? (
        <p className="text-sm text-[#A1A5AD]">Loading inquiries...</p>
      ) : messages.length === 0 ? (
        <div className="cwa-card-dark rounded-2xl p-10 text-center text-sm text-[#A1A5AD]">
          No contact inquiries received yet.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <div key={m.id} className="cwa-card-dark rounded-2xl p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-white">{m.subject}</h2>
                  <p className="text-xs text-[#A1A5AD]">
                    {m.full_name} • {m.email} • {m.phone} • {formatReadableDate(m.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded text-xs font-semibold ${
                      m.status === 'New'
                        ? 'bg-[#FF6B35]/20 text-[#FF6B35]'
                        : 'bg-emerald-500/15 text-emerald-300'
                    }`}
                  >
                    {m.status}
                  </span>
                  {m.status === 'New' && (
                    <button
                      type="button"
                      onClick={() => markReviewed(m.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/15 text-xs text-[#C5C9D0] hover:text-white"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      Mark Reviewed
                    </button>
                  )}
                </div>
              </div>
              <p className="text-sm text-[#C5C9D0] leading-relaxed">{m.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

