'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';

interface EnquiryResponse {
  id?: string;
  persisted?: boolean;
  message?: string;
  error?: {
    message?: string;
    fieldErrors?: Record<string, string[]>;
  };
}

export function ContactEnquiryForm() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setFieldErrors({});
    setSuccessMsg(null);

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email: email.trim() || undefined,
          message,
        }),
      });

      const payload = (await response.json()) as EnquiryResponse;

      if (!response.ok) {
        setErrorMsg(payload.error?.message ?? 'Please review the form and try again.');
        setFieldErrors(payload.error?.fieldErrors ?? {});
        return;
      }

      setSuccessMsg(
        payload.message ?? 'Your enquiry has been received. Our team will contact you shortly.',
      );
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch {
      setErrorMsg('Network error while sending your enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      noValidate
    >
      <div>
        <h3 className="text-lg font-bold text-slate-900">Send an Enquiry</h3>
        <p className="mt-1 text-sm text-slate-600">
          Have a general question about corporate travel, packages, or custom routes? Write to us
          here.
        </p>
      </div>

      {successMsg && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="enquiry-name" className="block text-xs font-semibold text-slate-700">
            Full Name *
          </label>
          <input
            id="enquiry-name"
            type="text"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
          />
          {fieldErrors.name?.[0] && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.name[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="enquiry-phone" className="block text-xs font-semibold text-slate-700">
            Mobile Number *
          </label>
          <input
            id="enquiry-phone"
            type="tel"
            required
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
          />
          {fieldErrors.phone?.[0] && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.phone[0]}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="enquiry-email" className="block text-xs font-semibold text-slate-700">
          Email Address (Optional)
        </label>
        <input
          id="enquiry-email"
          type="email"
          maxLength={160}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
        />
        {fieldErrors.email?.[0] && (
          <p className="mt-1 text-xs text-rose-600">{fieldErrors.email[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="enquiry-message" className="block text-xs font-semibold text-slate-700">
          Message *
        </label>
        <textarea
          id="enquiry-message"
          rows={4}
          required
          maxLength={1500}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share your travel dates, destination, or question..."
          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
        />
        {fieldErrors.message?.[0] && (
          <p className="mt-1 text-xs text-rose-600">{fieldErrors.message[0]}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60 sm:w-auto"
        style={{ backgroundColor: 'var(--brand-primary)' }}
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Sending...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" aria-hidden="true" />
            Send Enquiry
          </>
        )}
      </button>
    </form>
  );
}
