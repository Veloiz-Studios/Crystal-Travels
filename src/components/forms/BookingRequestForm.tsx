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
  initialNotes,
}: BookingRequestFormProps) {
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());

  const [tripType, setTripType] = useState(
    initialTripType && tripTypes.some((t) => t.code === initialTripType)
      ? initialTripType
      : (tripTypes[0]?.code ?? 'LOCAL'),
  );
  const [pickupAddress, setPickupAddress] = useState('');
  const [pickupCoords, setPickupCoords] = useState<Coordinates | null>(null);
  const [destAddress, setDestAddress] = useState('');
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
      <div className="space-y-6 rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-1 h-7 w-7 shrink-0 text-emerald-600" aria-hidden="true" />
          <div className="space-y-1">
            <span className="inline-block rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-amber-900">
              Status: {confirmation.status} (Awaiting Verification)
            </span>
            <h2 className="text-2xl font-bold text-slate-900">Booking Request Submitted</h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Booking Reference
            </p>
            <p className="mt-0.5 font-mono text-2xl font-bold tracking-wide text-slate-900">
              {confirmation.reference}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void copyReference(confirmation.reference)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {copiedRef ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Reference
              </>
            )}
          </button>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <p>{confirmation.notice}</p>
        </div>

        <dl className="grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold text-slate-500">Trip Type</dt>
            <dd className="font-medium text-slate-900">{tripType.replace(/_/g, ' ')}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-slate-500">Passengers</dt>
            <dd className="font-medium text-slate-900">{passengers}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-semibold text-slate-500">Pickup</dt>
            <dd className="font-medium text-slate-900">{pickupAddress}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-semibold text-slate-500">Destination</dt>
            <dd className="font-medium text-slate-900">{destAddress}</dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={handleReset}
          className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
          style={{ backgroundColor: 'var(--brand-primary)' }}
        >
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12" noValidate>
      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          >
            {errorMsg}
          </div>
        )}

        {/* Trip Type */}
        <div>
          <span className="block text-xs font-semibold text-slate-700">Trip Type *</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {tripTypes.map((t) => {
              const active = t.code === tripType;
              return (
                <button
                  key={t.code}
                  type="button"
                  onClick={() => setTripType(t.code)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? 'text-white shadow-sm'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                  style={active ? { backgroundColor: 'var(--brand-primary)' } : undefined}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Locations */}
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

        {/* Schedule & Passengers */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pickup-at" className="block text-xs font-semibold text-slate-700">
              Pickup Date &amp; Time (IST) *
            </label>
            <input
              id="pickup-at"
              type="datetime-local"
              required
              value={pickupLocal}
              onChange={(e) => setPickupLocal(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
            />
            {fieldErrors.pickupAt?.[0] && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.pickupAt[0]}</p>
            )}
          </div>

          {tripType === 'ROUND_TRIP' ? (
            <div>
              <label htmlFor="return-at" className="block text-xs font-semibold text-slate-700">
                Return Date &amp; Time (IST) *
              </label>
              <input
                id="return-at"
                type="datetime-local"
                required
                value={returnLocal}
                onChange={(e) => setReturnLocal(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
              />
              {fieldErrors.returnAt?.[0] && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.returnAt[0]}</p>
              )}
            </div>
          ) : (
            <div>
              <label htmlFor="passengers" className="block text-xs font-semibold text-slate-700">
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
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
              />
              {fieldErrors.passengers?.[0] && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.passengers[0]}</p>
              )}
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {tripType === 'ROUND_TRIP' && (
            <div>
              <label htmlFor="passengers-rt" className="block text-xs font-semibold text-slate-700">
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
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>
          )}

          <div>
            <label htmlFor="veh-cat" className="block text-xs font-semibold text-slate-700">
              Preferred Vehicle Category (Optional)
            </label>
            <select
              id="veh-cat"
              value={preferredVehicleCategory}
              onChange={(e) => setPreferredVehicleCategory(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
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
              <label htmlFor="flight-no" className="block text-xs font-semibold text-slate-700">
                Flight Number (Optional)
              </label>
              <input
                id="flight-no"
                type="text"
                maxLength={30}
                value={flightNumber}
                onChange={(e) => setFlightNumber(e.target.value)}
                placeholder="e.g. 6E 241"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>
          )}
        </div>

        {/* Customer Info */}
        <div className="space-y-4 border-t border-slate-100 pt-5">
          <h3 className="text-sm font-bold text-slate-900">Your Contact Details</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cust-name" className="block text-xs font-semibold text-slate-700">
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
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
              />
              {fieldErrors.fullName?.[0] && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.fullName[0]}</p>
              )}
            </div>

            <div>
              <label htmlFor="cust-phone" className="block text-xs font-semibold text-slate-700">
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
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
              />
              {fieldErrors.phone?.[0] && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.phone[0]}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="cust-email" className="block text-xs font-semibold text-slate-700">
              Email Address (Optional)
            </label>
            <input
              id="cust-email"
              type="email"
              maxLength={160}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
            />
            {fieldErrors.email?.[0] && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.email[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="cust-notes" className="block text-xs font-semibold text-slate-700">
              Additional Requirements (Optional)
            </label>
            <textarea
              id="cust-notes"
              rows={3}
              maxLength={1000}
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              placeholder="Luggage notes, child seat request, pickup landmark..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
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

        <p className="text-xs text-slate-500">
          No automated confirmation or online charge. Our team contacts you to verify trip details
          and confirm the INR fare.
        </p>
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

        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs leading-relaxed text-slate-600 shadow-sm">
          <p className="font-bold text-slate-900">What happens after you submit?</p>
          <ul className="mt-2 list-disc space-y-1.5 pl-4">
            <li>Your request is stored immediately with a unique reference number.</li>
            <li>Our operations desk verifies vehicle and driver availability.</li>
            <li>We contact you via phone or WhatsApp to confirm the INR fare before dispatch.</li>
          </ul>
        </div>
      </div>
    </form>
  );
}
