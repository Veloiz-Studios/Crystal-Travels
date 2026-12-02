import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, MessageCircle, Phone } from 'lucide-react';
import { requireAdminPageSession } from '@/lib/auth/session';
import { getAdminBookingDetail } from '@/modules/bookings/admin-service';
import { listAdminDrivers } from '@/modules/drivers/admin-service';
import { listAdminVehicles } from '@/modules/vehicles/admin-service';
import { computeDefaultAssignmentWindow } from '@/modules/assignments/conflict';
import { StatusBadge } from '@/components/admin/StatusBadge';
import { RoutePreviewMap } from '@/components/maps/RoutePreviewMap';
import {
  BookingAssignmentPanel,
  BookingPaymentsPanel,
  BookingQuotePanel,
  BookingTransitionPanel,
} from '@/components/admin/BookingDetailPanels';

function toIstInputLocal(date: Date): string {
  // Shift to UTC+05:30 for <input type="datetime-local">
  const ist = new Date(date.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 16);
}

export default async function AdminBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [session, routeParams] = await Promise.all([requireAdminPageSession(), params]);
  const [booking, drivers, vehicles] = await Promise.all([
    getAdminBookingDetail(routeParams.id),
    listAdminDrivers(),
    listAdminVehicles(),
  ]);

  if (!booking) {
    notFound();
  }

  const defaultWin = computeDefaultAssignmentWindow({
    pickupAt: booking.pickupAt,
    returnAt: booking.returnAt,
    tripType: booking.tripType,
    estDurationS: booking.estDurationS,
  });

  const waDigits = booking.customerPhone.replace(/\D/g, '');
  const pickupCoords =
    booking.pickupLat !== null && booking.pickupLng !== null
      ? { lat: booking.pickupLat, lng: booking.pickupLng }
      : null;
  const destCoords =
    booking.destLat !== null && booking.destLng !== null
      ? { lat: booking.destLat, lng: booking.destLng }
      : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/admin/bookings"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Bookings
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-bold text-slate-900">{booking.reference}</h1>
            <StatusBadge value={booking.status} />
            <StatusBadge value={booking.paymentStatus} />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={`tel:${booking.customerPhone}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            Call {booking.customerPhone}
          </a>
          <a
            href={`https://wa.me/${waDigits}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            WhatsApp Customer
          </a>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Details, Map, Assignments, Payments */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">Trip &amp; Customer Details</h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold text-slate-500">Customer</dt>
                <dd className="font-medium text-slate-900">
                  <Link href={`/admin/customers/${booking.customerId}`} className="hover:underline">
                    {booking.bookedByName}
                  </Link>
                </dd>
                <dd className="text-xs text-slate-500">{booking.customerPhone}</dd>
                {booking.customerEmail && (
                  <dd className="text-xs text-slate-500">{booking.customerEmail}</dd>
                )}
              </div>

              <div>
                <dt className="text-xs font-semibold text-slate-500">Trip Configuration</dt>
                <dd className="font-medium text-slate-900">{booking.tripType}</dd>
                <dd className="text-xs text-slate-600">
                  {booking.passengers} passengers ·{' '}
                  {booking.preferredVehicleCategory ?? 'Any category'}
                </dd>
                {booking.flightNumber && (
                  <dd className="text-xs text-slate-600">Flight: {booking.flightNumber}</dd>
                )}
              </div>

              <div>
                <dt className="text-xs font-semibold text-slate-500">Pickup (IST)</dt>
                <dd className="font-medium text-slate-900">{booking.pickupAddress}</dd>
                <dd className="text-xs text-slate-600">
                  {new Date(booking.pickupAt).toLocaleString('en-IN', {
                    timeZone: 'Asia/Kolkata',
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-semibold text-slate-500">Destination</dt>
                <dd className="font-medium text-slate-900">{booking.destAddress}</dd>
                {booking.returnAt && (
                  <dd className="text-xs text-slate-600">
                    Return:{' '}
                    {new Date(booking.returnAt).toLocaleString('en-IN', {
                      timeZone: 'Asia/Kolkata',
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </dd>
                )}
              </div>

              {booking.customerNotes && (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold text-slate-500">Customer Requirements</dt>
                  <dd className="mt-1 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                    {booking.customerNotes}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <RoutePreviewMap
            pickupLabel={booking.pickupAddress}
            pickupCoords={pickupCoords}
            destLabel={booking.destAddress}
            destCoords={destCoords}
            distanceMeters={booking.estDistanceM}
            durationSeconds={booking.estDurationS}
            geometryGeoJson={booking.routePolyline}
          />

          <BookingAssignmentPanel
            booking={booking}
            drivers={drivers}
            vehicles={vehicles}
            userRole={session.role}
            defaultStartLocal={toIstInputLocal(defaultWin.start)}
            defaultEndLocal={toIstInputLocal(defaultWin.end)}
          />

          <BookingPaymentsPanel booking={booking} />
        </div>

        {/* Right Column: Quote/Notes, Status Transitions, Audit History */}
        <div className="space-y-6 lg:col-span-5">
          <BookingQuotePanel booking={booking} />
          <BookingTransitionPanel booking={booking} />

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">Status History</h2>
            <ol className="mt-4 space-y-3 border-l-2 border-slate-200 pl-4 text-xs">
              {booking.history.map((h) => (
                <li key={h.id} className="space-y-0.5">
                  <p className="font-semibold text-slate-900">
                    {h.oldStatus ? `${h.oldStatus} → ${h.newStatus}` : `Created (${h.newStatus})`}
                  </p>
                  {h.reason && <p className="text-slate-600">{h.reason}</p>}
                  <p className="text-[11px] text-slate-400">
                    {new Date(h.changedAt).toLocaleString('en-IN', {
                      timeZone: 'Asia/Kolkata',
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}{' '}
                    {h.changedByName ? `· by ${h.changedByName}` : '· Public Submission'}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
