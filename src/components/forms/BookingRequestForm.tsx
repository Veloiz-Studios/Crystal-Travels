'use client';

import { useEffect, useState } from 'react';
import { Check, CheckCircle2, Copy, Loader2, ShieldAlert } from 'lucide-react';
import type { Coordinates, RoutePreview } from '@/integrations/maps/types';
import type { TripTypeConfig } from '@/modules/settings/types';
import { LocationAutocompleteInput } from '@/components/maps/LocationAutocompleteInput';
import { RoutePreviewMap } from '@/components/maps/RoutePreviewMap';

interface BookingRequestFormProps {
  tripTypes: TripTypeConfig[];
  vehicleCategories: string[];
  initialTripType?: string;
  initialVehicleCategory?: string;
  initialPickup?: string;
  initialDest?: string;
  initialNotes?: string;
}

interface BookingApiSuccess {
  bookingId: string;
  reference: string;
  status: string;
  createdAt: string;
  replayed: boolean;
  persisted: boolean;
  notice: string;
}

interface BookingApiError {
  error?: {
    message?: string;
    fieldErrors?: Record<string, string[]>;
  };
}

function toIstIsoString(localDateTime: string): string {
  if (!localDateTime) return '';
  return `${localDateTime}:00+05:30`;
}

function defaultPickupDateTimeLocal(): string {
  const now = new Date(Date.now() + 2 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

export function BookingRequestForm({
  tripTypes,
  vehicleCategories,
  initialTripType,
  initialVehicleCategory,
  initialPickup,
  initialDest,
  initialNotes,
}: BookingRequestFormProps) {
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());

  const [tripType, setTripType] = useState(
    initialTripType && tripTypes.some((t) => t.code === initialTripType)
      ? initialTripType
      : (tripTypes[0]?.code ?? 'LOCAL'),
  );
  const [pickupAddress, setPickupAddress] = useState(initialPickup ?? '');
  const [pickupCoords, setPickupCoords] = useState<Coordinates | null>(null);
  const [destAddress, setDestAddress] = useState(initialDest ?? '');
  const [destCoords, setDestCoords] = useState<Coordinates | null>(null);
  const [pickupLocal, setPickupLocal] = useState(defaultPickupDateTimeLocal);
  const [returnLocal, setReturnLocal] = useState('');
  const [passengers, setPassengers] = useState(2);
  const [preferredVehicleCategory, setPreferredVehicleCategory] = useState(
    initialVehicleCategory ?? '',
  );
  const [flightNumber, setFlightNumber] = useState('');
  const [customerNotes, setCustomerNotes] = useState(initialNotes ?? '');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const [routePreview, setRoutePreview] = useState<RoutePreview | null>(null);
  const [routeUnavailable, setRouteUnavailable] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [confirmation, setConfirmation] = useState<BookingApiSuccess | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  // Fetch route preview whenever both pickup and destination coordinates are selected
  useEffect(() => {
    if (!pickupCoords || !destCoords) {
      return;
    }

    let cancelled = false;
    async function loadRoute() {
      try {
        const res = await fetch('/api/maps/route', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ origin: pickupCoords, destination: destCoords }),
        });
        if (!res.ok) {
          if (!cancelled) setRouteUnavailable(true);
          return;
        }
        const data = (await res.json()) as {
          route?: RoutePreview | null;
          unavailable?: boolean;
        };
        if (!cancelled) {
          setRoutePreview(data.route ?? null);
          setRouteUnavailable(Boolean(data.unavailable));
        }
      } catch {
        if (!cancelled) setRouteUnavailable(true);
      }
    }

    void loadRoute();
    return () => {
      cancelled = true;
    };
  }, [pickupCoords, destCoords]);

  const activeRoute = pickupCoords && destCoords ? routePreview : null;
  const activeRouteUnavailable = Boolean(pickupCoords && destCoords && routeUnavailable);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setFieldErrors({});

    const payload = {
      fullName,
      phone,
      email: email.trim() || undefined,
      tripType,
      pickupAddress,
      ...(pickupCoords ? { pickupLat: pickupCoords.lat, pickupLng: pickupCoords.lng } : {}),
      destAddress,
      ...(destCoords ? { destLat: destCoords.lat, destLng: destCoords.lng } : {}),
      pickupAt: toIstIsoString(pickupLocal),
      ...(returnLocal ? { returnAt: toIstIsoString(returnLocal) } : {}),
      passengers: Number(passengers),
      ...(preferredVehicleCategory ? { preferredVehicleCategory } : {}),
      ...(flightNumber.trim() ? { flightNumber: flightNumber.trim() } : {}),
      ...(activeRoute
        ? {
            estDistanceM: activeRoute.distanceMeters,
            estDurationS: activeRoute.durationSeconds,
            ...(activeRoute.geometryGeoJson
              ? { routePolyline: activeRoute.geometryGeoJson }
              : {}),
          }
        : {}),
      ...(customerNotes.trim() ? { customerNotes: customerNotes.trim() } : {}),
    };

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const err = (await response.json()) as BookingApiError;
        setErrorMsg(err.error?.message ?? 'Please review the highlighted fields.');
        setFieldErrors(err.error?.fieldErrors ?? {});
        // Rotate key if user hit an idempotency conflict or validation edit
        if (response.status === 409) {
          setIdempotencyKey(crypto.randomUUID());
        }
        return;
      }

      const data = (await response.json()) as BookingApiSuccess;
      setConfirmation(data);
    } catch {
      // Keep same idempotencyKey so network retry doesn't create a duplicate
      setErrorMsg('Network error submitting your booking. You can safely retry.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setConfirmation(null);
    setErrorMsg(null);
    setFieldErrors({});
    setPickupAddress('');
    setPickupCoords(null);
    setDestAddress('');
    setDestCoords(null);
    setRoutePreview(null);
    setCustomerNotes('');
    setFlightNumber('');
    setIdempotencyKey(crypto.randomUUID());
  }

  async function copyReference(ref: string) {
    try {
      await navigator.clipboard.writeText(ref);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  if (confirmation) {
    return (
      <div className="space-y-6 border border-[#E5DFD0] bg-white p-6 sm:p-8">
        <div className="flex items-start gap-3.5 border-b border-[#E5DFD0] pb-5">
          <CheckCircle2 className="mt-1 h-7 w-7 shrink-0 text-emerald-700" aria-hidden="true" />
          <div className="space-y-1.5">
            <span className="inline-block rounded-sm border border-[#C87A19]/40 bg-[#F2EDE2] px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A5B0F]">
              Status: {confirmation.status} · Awaiting Verification
            </span>
            <h2 className="font-display text-3xl text-[#111827]">Booking Request Submitted</h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E5DFD0] bg-[#F2EDE2]/70 p-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#525866]">
              Booking Reference
            </p>
            <p className="tabular-nums mt-1 font-mono text-2xl font-bold tracking-wide text-[#111827]">
              {confirmation.reference}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void copyReference(confirmation.reference)}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#E5DFD0] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#111827] hover:bg-[#FAF8F3]"
          >
            {copiedRef ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[var(--brand-accent)]" aria-hidden="true" />
                Copy Reference
              </>
            )}
          </button>
        </div>

        <div className="flex items-start gap-3 border-l-2 border-[#C87A19] bg-[#FAF8F3] p-4 text-sm text-[#111827]">
          <ShieldAlert
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-accent)]"
            aria-hidden="true"
          />
          <p>{confirmation.notice}</p>
        </div>

        <dl className="grid gap-4 border-t border-[#E5DFD0] pt-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]">
              Trip Type
            </dt>
            <dd className="mt-0.5 font-medium text-[#111827]">{tripType.replace(/_/g, ' ')}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]">
              Passengers
            </dt>
            <dd className="tabular-nums mt-0.5 font-medium text-[#111827]">{passengers}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]">
              Pickup
            </dt>
            <dd className="mt-0.5 font-medium text-[#111827]">{pickupAddress}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]">
              Destination
            </dt>
            <dd className="mt-0.5 font-medium text-[#111827]">{destAddress}</dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={handleReset}
          className="rounded-sm px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:opacity-92"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12" noValidate>
      <div className="space-y-7 border border-[#E5DFD0] bg-white p-6 sm:p-8 lg:col-span-7">
        {errorMsg && (
          <div
            role="alert"
            className="border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          >
            {errorMsg}
          </div>
        )}

        {/* Section 01: Trip & Route */}
        <section className="space-y-5">
          <div className="flex items-center gap-3 border-b border-[#E5DFD0] pb-3">
            <span className="tabular-nums font-display text-lg text-[var(--brand-accent-text)]">
              01
            </span>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#111827]">
              Trip Category &amp; Route
            </h2>
          </div>

          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]">
              Trip Type *
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {tripTypes.map((t) => {
                const active = t.code === tripType;
                return (
                  <button
                    key={t.code}
                    type="button"
                    onClick={() => setTripType(t.code)}
                    aria-pressed={active}
                    className={`truncate rounded-sm px-3 py-2 text-center text-xs font-semibold transition ${
                      active
                        ? 'text-white'
                        : 'border border-[#E5DFD0] bg-[#FAF8F3] text-[#525866] hover:border-[#C87A19]/50 hover:text-[#111827]'
                    }`}
                    style={active ? { backgroundColor: 'var(--brand-primary)' } : undefined}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <LocationAutocompleteInput
              label="Pickup Location"
              placeholder="e.g. Bhawani Peth, Pune"
              value={pickupAddress}
              error={fieldErrors.pickupAddress?.[0]}
              onChangeAddress={setPickupAddress}
              onSelectCoordinates={setPickupCoords}
            />
            <LocationAutocompleteInput
              label="Destination"
              placeholder="e.g. Pune International Airport"
              value={destAddress}
              error={fieldErrors.destAddress?.[0]}
              onChangeAddress={setDestAddress}
              onSelectCoordinates={setDestCoords}
            />
          </div>
        </section>

        {/* Section 02: Schedule & Vehicle */}
        <section className="space-y-5 pt-2">
          <div className="flex items-center gap-3 border-b border-[#E5DFD0] pb-3">
            <span className="tabular-nums font-display text-lg text-[var(--brand-accent-text)]">
              02
            </span>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#111827]">
              Schedule &amp; Fleet Preference
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pickup-at"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]"
              >
                Pickup Date &amp; Time (IST) *
              </label>
              <input
                id="pickup-at"
                type="datetime-local"
                required
                value={pickupLocal}
                onChange={(e) => setPickupLocal(e.target.value)}
                className="mt-1.5 w-full rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/50 px-3.5 py-2.5 text-sm text-[#111827] focus:border-[var(--brand-primary)] focus:bg-white focus:outline-none"
              />
              {fieldErrors.pickupAt?.[0] && (
                <p className="mt-1 text-xs text-rose-700">{fieldErrors.pickupAt[0]}</p>
              )}
            </div>

            {tripType === 'ROUND_TRIP' ? (
              <div>
                <label
                  htmlFor="return-at"
                  className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]"
                >
                  Return Date &amp; Time (IST) *
                </label>
                <input
                  id="return-at"
                  type="datetime-local"
                  required
                  value={returnLocal}
                  onChange={(e) => setReturnLocal(e.target.value)}
                  className="mt-1.5 w-full rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/50 px-3.5 py-2.5 text-sm text-[#111827] focus:border-[var(--brand-primary)] focus:bg-white focus:outline-none"
                />
                {fieldErrors.returnAt?.[0] && (
                  <p className="mt-1 text-xs text-rose-700">{fieldErrors.returnAt[0]}</p>
                )}
              </div>
            ) : (
              <div>
                <label
                  htmlFor="passengers"
                  className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]"
                >
                  Passengers *
                </label>
                <input
                  id="passengers"
                  type="number"
                  min={1}
                  max={50}
                  required
                  value={passengers}
                  onChange={(e) => setPassengers(Number(e.target.value))}
                  className="tabular-nums mt-1.5 w-full rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/50 px-3.5 py-2.5 text-sm text-[#111827] focus:border-[var(--brand-primary)] focus:bg-white focus:outline-none"
                />
                {fieldErrors.passengers?.[0] && (
                  <p className="mt-1 text-xs text-rose-700">{fieldErrors.passengers[0]}</p>
                )}
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {tripType === 'ROUND_TRIP' && (
              <div>
                <label
                  htmlFor="passengers-rt"
                  className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]"
                >
                  Passengers *
                </label>
                <input
                  id="passengers-rt"
                  type="number"
                  min={1}
                  max={50}
                  required
                  value={passengers}
                  onChange={(e) => setPassengers(Number(e.target.value))}
                  className="tabular-nums mt-1.5 w-full rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/50 px-3.5 py-2.5 text-sm text-[#111827] focus:border-[var(--brand-primary)] focus:bg-white focus:outline-none"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="veh-cat"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]"
              >
                Preferred Vehicle Category
              </label>
              <select
                id="veh-cat"
                value={preferredVehicleCategory}
                onChange={(e) => setPreferredVehicleCategory(e.target.value)}
                className="mt-1.5 w-full rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/50 px-3.5 py-2.5 text-sm text-[#111827] focus:border-[var(--brand-primary)] focus:bg-white focus:outline-none"
              >
                <option value="">Any suitable vehicle</option>
                {vehicleCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>

            {tripType === 'AIRPORT' && (
              <div>
                <label
                  htmlFor="flight-no"
                  className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]"
                >
                  Flight Number (Optional)
                </label>
                <input
                  id="flight-no"
                  type="text"
                  maxLength={30}
                  value={flightNumber}
                  onChange={(e) => setFlightNumber(e.target.value)}
                  placeholder="e.g. 6E 241"
                  className="mt-1.5 w-full rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/50 px-3.5 py-2.5 text-sm text-[#111827] focus:border-[var(--brand-primary)] focus:bg-white focus:outline-none"
                />
              </div>
            )}
          </div>
        </section>

        {/* Section 03: Contact Info */}
        <section className="space-y-4 pt-2">
          <div className="flex items-center gap-3 border-b border-[#E5DFD0] pb-3">
            <span className="tabular-nums font-display text-lg text-[var(--brand-accent-text)]">
              03
            </span>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#111827]">
              Your Contact Details
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cust-name"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]"
              >
                Full Name *
              </label>
              <input
                id="cust-name"
                type="text"
                required
                maxLength={120}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="mt-1.5 w-full rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/50 px-3.5 py-2.5 text-sm text-[#111827] focus:border-[var(--brand-primary)] focus:bg-white focus:outline-none"
              />
              {fieldErrors.fullName?.[0] && (
                <p className="mt-1 text-xs text-rose-700">{fieldErrors.fullName[0]}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="cust-phone"
                className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]"
              >
                Mobile Number *
              </label>
              <input
                id="cust-phone"
                type="tel"
                required
                maxLength={20}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="mt-1.5 w-full rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/50 px-3.5 py-2.5 text-sm text-[#111827] focus:border-[var(--brand-primary)] focus:bg-white focus:outline-none"
              />
              {fieldErrors.phone?.[0] && (
                <p className="mt-1 text-xs text-rose-700">{fieldErrors.phone[0]}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="cust-email"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]"
            >
              Email Address (Optional)
            </label>
            <input
              id="cust-email"
              type="email"
              maxLength={160}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/50 px-3.5 py-2.5 text-sm text-[#111827] focus:border-[var(--brand-primary)] focus:bg-white focus:outline-none"
            />
            {fieldErrors.email?.[0] && (
              <p className="mt-1 text-xs text-rose-700">{fieldErrors.email[0]}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="cust-notes"
              className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#525866]"
            >
              Additional Requirements (Optional)
            </label>
            <textarea
              id="cust-notes"
              rows={3}
              maxLength={1000}
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              placeholder="Luggage notes, child seat request, pickup landmark..."
              className="mt-1.5 w-full rounded-sm border border-[#E5DFD0] bg-[#FAF8F3]/50 px-3.5 py-2.5 text-sm text-[#111827] focus:border-[var(--brand-primary)] focus:bg-white focus:outline-none"
            />
          </div>
        </section>

        <div className="space-y-3 border-t border-[#E5DFD0] pt-5">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-sm px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:opacity-92 disabled:opacity-60"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Submitting Booking Request...
              </>
            ) : (
              'Submit Booking Request'
            )}
          </button>

          <p className="text-xs text-[#525866]">
            No automated confirmation or online charge. Our Bhawani Peth desk contacts you directly
            to verify details and agree the INR fare.
          </p>
        </div>
      </div>

      {/* Side Route Preview */}
      <div className="space-y-5 lg:col-span-5">
        <RoutePreviewMap
          pickupLabel={pickupAddress}
          pickupCoords={pickupCoords}
          destLabel={destAddress}
          destCoords={destCoords}
          distanceMeters={activeRoute?.distanceMeters ?? null}
          durationSeconds={activeRoute?.durationSeconds ?? null}
          geometryGeoJson={activeRoute?.geometryGeoJson ?? null}
          routeUnavailable={activeRouteUnavailable}
        />

        <div className="border border-[#E5DFD0] bg-white p-6 text-xs leading-relaxed text-[#525866]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--brand-accent-text)]">
            Concierge Protocol
          </p>
          <p className="font-display mt-1 text-lg text-[#111827]">
            What happens after you submit?
          </p>
          <ol className="mt-3 space-y-2.5 border-t border-[#E5DFD0] pt-3">
            <li className="flex gap-2.5">
              <span className="tabular-nums font-semibold text-[#111827]">01.</span>
              <span>Your request is logged immediately with a unique booking reference.</span>
            </li>
            <li className="flex gap-2.5">
              <span className="tabular-nums font-semibold text-[#111827]">02.</span>
              <span>Our operations desk verifies vehicle and driver schedule availability.</span>
            </li>
            <li className="flex gap-2.5">
              <span className="tabular-nums font-semibold text-[#111827]">03.</span>
              <span>We contact you via phone or WhatsApp to confirm the INR fare before dispatch.</span>
            </li>
          </ol>
        </div>
      </div>
    </form>
  );
}
