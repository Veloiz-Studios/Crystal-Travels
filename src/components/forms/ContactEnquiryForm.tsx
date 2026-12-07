'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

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
      className="space-y-5 border border-[#E5DFD0] bg-white p-6 sm:p-8"
      noValidate
    >
      <div className="border-b border-[#E5DFD0] pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--brand-accent-text)]">
          Direct Desk Message
        </p>
        <h2 className="font-display mt-1 text-2xl text-[#111827]">Send an Enquiry</h2>
        <p className="mt-1 text-sm text-[#525866]">
          Have a question about corporate contracts, outstation itineraries, or custom routes? Write
          to our Pune desk below.
        </p>
      </div>

      {successMsg && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="border-l-2 border-emerald-700 bg-emerald-50 p-4 text-sm text-emerald-900"
        >
          {successMsg}
        </motion.div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="enquiry-name"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]"
          >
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
            className="mt-1.5 w-full rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/50 px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#525866]/65 focus:border-[var(--brand-primary)] focus:bg-white focus:outline-none"
          />
          {fieldErrors.name?.[0] && (
            <p className="mt-1 text-xs text-rose-700">{fieldErrors.name[0]}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="enquiry-phone"
            className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]"
          >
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
            className="mt-1.5 w-full rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/50 px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#525866]/65 focus:border-[var(--brand-primary)] focus:bg-white focus:outline-none"
          />
          {fieldErrors.phone?.[0] && (
            <p className="mt-1 text-xs text-rose-700">{fieldErrors.phone[0]}</p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="enquiry-email"
          className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]"
        >
          Email Address (Optional)
        </label>
        <input
          id="enquiry-email"
          type="email"
          maxLength={160}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="mt-1.5 w-full rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/50 px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#525866]/65 focus:border-[var(--brand-primary)] focus:bg-white focus:outline-none"
        />
        {fieldErrors.email?.[0] && (
          <p className="mt-1 text-xs text-rose-700">{fieldErrors.email[0]}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="enquiry-message"
          className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]"
        >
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
          className="mt-1.5 w-full rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/50 px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#525866]/65 focus:border-[var(--brand-primary)] focus:bg-white focus:outline-none"
        />
        {fieldErrors.message?.[0] && (
          <p className="mt-1 text-xs text-rose-700">{fieldErrors.message[0]}</p>
        )}
      </div>

      <motion.button
        type="submit"
        disabled={submitting}
        whileTap={{ scale: 0.985 }}
        className="inline-flex w-full items-center justify-center gap-2 rounded-sm px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:opacity-92 disabled:opacity-60 sm:w-auto"
        style={{ backgroundColor: 'var(--brand-primary)' }}
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Sending...
          </>
        ) : (
          'Send Enquiry'
        )}
      </motion.button>
    </form>
  );
}
