'use client';

import { useActionState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  transitionBookingStatusAction,
  updateBookingDetailsAction,
  type AdminMutationState,
} from '@/modules/bookings/actions';
import {
  assignBookingResourcesAction,
  releaseAssignmentAction,
} from '@/modules/assignments/actions';
import { recordManualPaymentAction } from '@/modules/payments/actions';
import { PAYMENT_METHODS } from '@/modules/payments/schemas';
import { canTransitionBookingStatus, BOOKING_STATUSES } from '@/modules/bookings/state-machine';
import type { AdminRole } from '@/lib/auth/roles';
import type { AdminBookingDetail } from '@/modules/bookings/admin-repository';
import type { AdminDriverItem } from '@/modules/drivers/admin-service';
import type { AdminVehicleItem } from '@/modules/vehicles/admin-service';

const EMPTY_STATE: AdminMutationState = {};

function ActionBanner({ state }: { state: AdminMutationState }) {
  if (state.error) {
    return (
      <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
        {state.error}
      </p>
    );
  }
  if (state.message) {
    return (
      <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
        {state.message}
      </p>
    );
  }
  return null;
}

export function BookingQuotePanel({ booking }: { booking: AdminBookingDetail }) {
  const [state, action, pending] = useActionState(updateBookingDetailsAction, EMPTY_STATE);

  return (
    <form
      action={action}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <input type="hidden" name="bookingId" value={booking.id} />
      <h2 className="text-base font-bold text-slate-900">Quote, Notes &amp; Classification</h2>
      <ActionBanner state={state} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="quoted-fare" className="block text-xs font-semibold text-slate-700">
            Quoted Fare (INR)
          </label>
          <input
            id="quoted-fare"
            name="quotedFareInr"
            type="number"
            min={0}
            defaultValue={booking.quotedFareInr ?? ''}
            placeholder="e.g. 2400"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="classification" className="block text-xs font-semibold text-slate-700">
            Analytics Classification
          </label>
          <select
            id="classification"
            name="classification"
            defaultValue={booking.classification}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="VALID">VALID</option>
            <option value="SPAM">SPAM</option>
            <option value="DUPLICATE">DUPLICATE</option>
            <option value="TEST">TEST</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="admin-notes" className="block text-xs font-semibold text-slate-700">
          Internal Admin Notes
        </label>
        <textarea
          id="admin-notes"
          name="adminNotes"
          rows={3}
          defaultValue={booking.adminNotes ?? ''}
          placeholder="Call summary, agreed fare terms, pickup instructions..."
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
      >
        {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        Save Notes &amp; Quote
      </button>
    </form>
  );
}

export function BookingTransitionPanel({ booking }: { booking: AdminBookingDetail }) {
  const [state, action, pending] = useActionState(transitionBookingStatusAction, EMPTY_STATE);
  const allowedNext = BOOKING_STATUSES.filter((s) =>
    canTransitionBookingStatus(booking.status, s),
  );

  return (
    <form
      action={action}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <input type="hidden" name="bookingId" value={booking.id} />
      <h2 className="text-base font-bold text-slate-900">Update Booking Status</h2>
      <ActionBanner state={state} />

      {allowedNext.length === 0 ? (
        <p className="text-xs text-slate-500">
          This booking is in a terminal state (<strong>{booking.status}</strong>). No further status
          transitions are permitted.
        </p>
      ) : (
        <>
          <div>
            <label htmlFor="next-status" className="block text-xs font-semibold text-slate-700">
              Next Status
            </label>
            <select
              id="next-status"
              name="nextStatus"
              defaultValue={allowedNext[0]}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              {allowedNext.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="status-reason" className="block text-xs font-semibold text-slate-700">
              Reason / Note (Mandatory for Reject, Cancel, or Assignment Withdrawal)
            </label>
            <input
              id="status-reason"
              name="reason"
              type="text"
              maxLength={400}
              placeholder="Reason or verification summary..."
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
          >
            {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Apply Status Change
          </button>
        </>
      )}
    </form>
  );
}

export function BookingAssignmentPanel({
  booking,
  drivers,
  vehicles,
  userRole,
  defaultStartLocal,
  defaultEndLocal,
}: {
  booking: AdminBookingDetail;
  drivers: AdminDriverItem[];
  vehicles: AdminVehicleItem[];
  userRole: AdminRole;
  defaultStartLocal: string;
  defaultEndLocal: string;
}) {
  const [assignState, assignAction, assignPending] = useActionState(
    assignBookingResourcesAction,
    EMPTY_STATE,
  );
  const [releaseState, releaseAction, releasePending] = useActionState(
    releaseAssignmentAction,
    EMPTY_STATE,
  );

  const canAssign = booking.status === 'CONFIRMED' || booking.status === 'ASSIGNED';
  const canOverride = userRole === 'ADMIN' || userRole === 'OWNER';
  const activeDrivers = drivers.filter((d) => d.isActive);
  const availableVehicles = vehicles.filter((v) => v.status === 'AVAILABLE');
  const activeAssignments = booking.assignments.filter((a) => !a.releasedAt);

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-bold text-slate-900">Driver &amp; Vehicle Assignment</h2>
      <ActionBanner state={assignState} />
      <ActionBanner state={releaseState} />

      {activeAssignments.length > 0 && (
        <div className="space-y-2">
          {activeAssignments.map((a) => (
            <div
              key={a.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-violet-200 bg-violet-50 p-3 text-xs"
            >
              <div>
                <p className="font-bold text-violet-950">
                  {a.driverName} · {a.vehicleName}{' '}
                  {a.vehicleRegNo ? `(${a.vehicleRegNo})` : ''}
                </p>
                {a.overrideReason && (
                  <p className="text-amber-800">Override reason: {a.overrideReason}</p>
                )}
              </div>
              <form action={releaseAction}>
                <input type="hidden" name="bookingId" value={booking.id} />
                <input type="hidden" name="assignmentId" value={a.id} />
                <button
                  type="submit"
                  disabled={releasePending}
                  className="rounded-lg border border-violet-300 bg-white px-2.5 py-1 font-semibold text-violet-900 hover:bg-violet-100"
                >
                  Release
                </button>
              </form>
            </div>
          ))}
        </div>
      )}

      {!canAssign ? (
        <p className="text-xs text-slate-500">
          {booking.status === 'PENDING' || booking.status === 'CONTACTED'
            ? 'Confirm this booking first (CONFIRMED) before assigning a driver and vehicle.'
            : `Assignment changes are closed because this booking is ${booking.status}.`}
        </p>
      ) : (
        <form action={assignAction} className="space-y-3">
          <input type="hidden" name="bookingId" value={booking.id} />

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="assign-driver" className="block text-xs font-semibold text-slate-700">
                Driver
              </label>
              <select
                id="assign-driver"
                name="driverId"
                required
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">Select active driver...</option>
                {activeDrivers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.fullName} ({d.phone})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="assign-vehicle"
                className="block text-xs font-semibold text-slate-700"
              >
                Vehicle
              </label>
              <select
                id="assign-vehicle"
                name="vehicleId"
                required
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">Select available vehicle...</option>
                {availableVehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.category}) {v.registrationNo ? `— ${v.registrationNo}` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="win-start" className="block text-xs font-semibold text-slate-700">
                Window Start (IST)
              </label>
              <input
                id="win-start"
                name="windowStart"
                type="datetime-local"
                required
                defaultValue={defaultStartLocal}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="win-end" className="block text-xs font-semibold text-slate-700">
                Window End (IST)
              </label>
              <input
                id="win-end"
                name="windowEnd"
                type="datetime-local"
                required
                defaultValue={defaultEndLocal}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          {canOverride && (
            <div>
              <label
                htmlFor="override-reason"
                className="block text-xs font-semibold text-slate-700"
              >
                Conflict Override Reason (ADMIN/OWNER only — leave blank for strict check)
              </label>
              <input
                id="override-reason"
                name="overrideReason"
                type="text"
                maxLength={400}
                placeholder="Only fill if overriding an overlapping trip conflict..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={assignPending}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-800 disabled:opacity-60"
          >
            {assignPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Assign Driver &amp; Vehicle
          </button>
        </form>
      )}
    </div>
  );
}

export function BookingPaymentsPanel({ booking }: { booking: AdminBookingDetail }) {
  const [state, action, pending] = useActionState(recordManualPaymentAction, EMPTY_STATE);
  const totalPaid = booking.payments.reduce((sum, p) => sum + p.amountInr, 0);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">Manual Payment Tracking</h2>
          <p className="text-[11px] text-slate-500">
            Manually recorded entries only — not verified payment gateway transactions.
          </p>
        </div>
        <div className="text-right text-xs">
          <p className="font-bold text-slate-900">
            Total Recorded: INR {totalPaid.toLocaleString('en-IN')}
          </p>
          <p className="text-slate-500">Status: {booking.paymentStatus}</p>
        </div>
      </div>

      <ActionBanner state={state} />

      {booking.payments.length > 0 && (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-100 bg-slate-50 text-xs">
          {booking.payments.map((p) => (
            <li key={p.id} className="flex items-center justify-between px-3 py-2">
              <div>
                <span className="font-semibold text-slate-900">
                  INR {p.amountInr.toLocaleString('en-IN')}
                </span>{' '}
                <span className="text-slate-600">
                  via {p.method} on {p.paidOn}
                </span>
                {p.notes && <p className="text-slate-500">{p.notes}</p>}
              </div>
              <span className="text-slate-400">{p.recordedByName ?? 'Admin'}</span>
            </li>
          ))}
        </ul>
      )}

      <form action={action} className="grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2">
        <input type="hidden" name="bookingId" value={booking.id} />

        <div>
          <label htmlFor="pay-amount" className="block text-xs font-semibold text-slate-700">
            Amount Received (INR) *
          </label>
          <input
            id="pay-amount"
            name="amountInr"
            type="number"
            min={1}
            required
            placeholder="1000"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="pay-method" className="block text-xs font-semibold text-slate-700">
            Method *
          </label>
          <select
            id="pay-method"
            name="method"
            defaultValue="CASH"
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            {PAYMENT_METHODS.map((m) => (
              <option key={m} value={m}>
                {m.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="pay-date" className="block text-xs font-semibold text-slate-700">
            Payment Date *
          </label>
          <input
            id="pay-date"
            name="paidOn"
            type="date"
            required
            defaultValue={today}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="pay-notes" className="block text-xs font-semibold text-slate-700">
            Notes (Optional)
          </label>
          <input
            id="pay-notes"
            name="notes"
            type="text"
            maxLength={400}
            placeholder="Advance paid by UPI..."
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Record Manual Payment
          </button>
        </div>
      </form>
    </div>
  );
}
