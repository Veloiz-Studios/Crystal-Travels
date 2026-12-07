'use client';

import { useActionState } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import {
  addTestimonialAction,
  deleteGalleryAction,
  saveDestinationCmsAction,
  savePackageCmsAction,
  saveServiceCmsAction,
  toggleCmsPublishAction,
  uploadGalleryAction,
} from '@/modules/cms/actions';
import type { AdminMutationState } from '@/modules/bookings/actions';

const EMPTY_STATE: AdminMutationState = {};

function Banner({ state }: { state: AdminMutationState }) {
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

interface CmsOverviewData {
  services: Array<Record<string, unknown>>;
  destinations: Array<Record<string, unknown>>;
  packages: Array<Record<string, unknown>>;
  gallery: Array<Record<string, unknown>>;
  testimonials: Array<Record<string, unknown>>;
}

export function CmsManager({ data }: { data: CmsOverviewData }) {
  const [svcState, svcAction, svcPending] = useActionState(saveServiceCmsAction, EMPTY_STATE);
  const [destState, destAction, destPending] = useActionState(
    saveDestinationCmsAction,
    EMPTY_STATE,
  );
  const [pkgState, pkgAction, pkgPending] = useActionState(savePackageCmsAction, EMPTY_STATE);
  const [galState, galAction, galPending] = useActionState(uploadGalleryAction, EMPTY_STATE);
  const [testState, testAction, testPending] = useActionState(addTestimonialAction, EMPTY_STATE);

  return (
    <div className="space-y-8">
      {/* Services CMS */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Services ({data.services.length})</h2>
        <Banner state={svcState} />
        <form action={svcAction} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            name="name"
            required
            placeholder="Service name"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            name="slug"
            required
            placeholder="slug-e-g-corporate"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            name="shortDescription"
            placeholder="Short summary"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <input type="checkbox" name="isPublished" defaultChecked />
              Publish
            </label>
            <button
              type="submit"
              disabled={svcPending}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
            >
              {svcPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              Add Service
            </button>
          </div>
        </form>

        <div className="divide-y divide-slate-100 text-xs">
          {data.services.map((s) => (
            <div key={String(s.id)} className="flex items-center justify-between py-2.5">
              <div>
                <span className="font-semibold text-slate-900">{String(s.name)}</span>{' '}
                <span className="font-mono text-slate-400">/{String(s.slug)}</span>
              </div>
              <form action={toggleCmsPublishAction}>
                <input type="hidden" name="table" value="services" />
                <input type="hidden" name="id" value={String(s.id)} />
                <input type="hidden" name="nextPublished" value={String(!s.is_published)} />
                <button
                  type="submit"
                  className={`rounded-lg px-2.5 py-1 font-semibold ${
                    s.is_published
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {s.is_published ? 'Published' : 'Draft'}
                </button>
              </form>
            </div>
          ))}
        </div>
      </section>

      {/* Destinations & Packages CMS */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">
          Destinations ({data.destinations.length}) &amp; Tour Packages ({data.packages.length})
        </h2>
        <Banner state={destState} />
        <form action={destAction} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            name="name"
            required
            placeholder="Destination name"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            name="slug"
            required
            placeholder="lonavala"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            name="description"
            placeholder="Short destination note"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <input type="checkbox" name="isPublished" defaultChecked />
              Publish
            </label>
            <button
              type="submit"
              disabled={destPending}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
            >
              Add Destination
            </button>
          </div>
        </form>

        <Banner state={pkgState} />
        <form
          action={pkgAction}
          className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          <select
            name="destinationId"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="">No specific destination</option>
            {data.destinations.map((d) => (
              <option key={String(d.id)} value={String(d.id)}>
                {String(d.name)}
              </option>
            ))}
          </select>
          <input
            name="name"
            required
            placeholder="Package name"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            name="slug"
            required
            placeholder="lonavala-day-trip"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            name="startingPriceInr"
            type="number"
            min={0}
            placeholder="Starting INR (blank = Enquiry)"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <input type="checkbox" name="isPublished" defaultChecked />
              Publish
            </label>
            <button
              type="submit"
              disabled={pkgPending}
              className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
            >
              Add Package
            </button>
          </div>
        </form>

        <div className="divide-y divide-slate-100 text-xs">
          {data.packages.map((p) => (
            <div key={String(p.id)} className="flex items-center justify-between py-2.5">
              <div>
                <span className="font-semibold text-slate-900">{String(p.name)}</span>{' '}
                <span className="text-slate-500">
                  {typeof p.starting_price_inr === 'number'
                    ? `· INR ${p.starting_price_inr}`
                    : '· Enquiry Only'}
                </span>
              </div>
              <form action={toggleCmsPublishAction}>
                <input type="hidden" name="table" value="tour_packages" />
                <input type="hidden" name="id" value={String(p.id)} />
                <input type="hidden" name="nextPublished" value={String(!p.is_published)} />
                <button
                  type="submit"
                  className={`rounded-lg px-2.5 py-1 font-semibold ${
                    p.is_published
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {p.is_published ? 'Published' : 'Draft'}
                </button>
              </form>
            </div>
          ))}
        </div>
      </section>

      {/* Gallery CMS */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Gallery ({data.gallery.length})</h2>
        <Banner state={galState} />
        <form action={galAction} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            name="photo"
            type="file"
            required
            accept="image/jpeg,image/png,image/webp"
            className="text-xs text-slate-700"
          />
          <select
            name="category"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            <option value="VEHICLE">VEHICLE</option>
            <option value="TOUR">TOUR</option>
            <option value="DESTINATION">DESTINATION</option>
            <option value="BUSINESS">BUSINESS</option>
          </select>
          <input
            name="caption"
            placeholder="Caption (optional)"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <input type="checkbox" name="isPublished" defaultChecked />
              Publish
            </label>
            <button
              type="submit"
              disabled={galPending}
              className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
            >
              Upload Photo
            </button>
          </div>
        </form>

        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {data.gallery.map((g) => (
            <div key={String(g.id)} className="rounded-xl border border-slate-200 p-2 text-xs">
              {typeof g.imageUrl === 'string' && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={g.imageUrl}
                  alt={String(g.caption ?? 'Gallery item')}
                  className="mb-2 aspect-video w-full rounded-lg object-cover"
                />
              )}
              <p className="truncate font-semibold text-slate-800">{String(g.category)}</p>
              <div className="mt-2 flex items-center justify-between">
                <form action={toggleCmsPublishAction}>
                  <input type="hidden" name="table" value="gallery_items" />
                  <input type="hidden" name="id" value={String(g.id)} />
                  <input type="hidden" name="nextPublished" value={String(!g.is_published)} />
                  <button type="submit" className="text-[11px] font-semibold text-slate-700">
                    {g.is_published ? 'Published' : 'Hidden'}
                  </button>
                </form>
                <form action={deleteGalleryAction}>
                  <input type="hidden" name="id" value={String(g.id)} />
                  <button
                    type="submit"
                    aria-label="Delete photo"
                    className="text-rose-600 hover:text-rose-800"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Genuine Testimonials CMS */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Verified Testimonials ({data.testimonials.length})
          </h2>
          <p className="text-xs text-slate-500">
            Publish only genuine customer testimonials with owner permission.
          </p>
        </div>
        <Banner state={testState} />
        <form action={testAction} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            name="authorName"
            required
            placeholder="Customer name"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            name="source"
            placeholder="Source (e.g. Google Review)"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            name="body"
            required
            placeholder="Verified quote (min 10 chars)"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <input type="checkbox" name="isPublished" defaultChecked />
              Publish
            </label>
            <button
              type="submit"
              disabled={testPending}
              className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
            >
              Add Review
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
