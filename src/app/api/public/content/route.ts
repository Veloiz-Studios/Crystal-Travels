import { NextResponse } from 'next/server';
import { getPublicSiteSettings } from '@/modules/settings/service';
import { getPublishedServices } from '@/modules/services/service';
import { getPublishedDestinations, getPublishedPackages } from '@/modules/packages/service';
import { getPublishedGallery } from '@/modules/gallery/service';
import { getPublishedTestimonials } from '@/modules/testimonials/service';

export async function GET() {
  const [settings, services, destinations, packages, gallery, testimonials] = await Promise.all([
    getPublicSiteSettings(),
    getPublishedServices(),
    getPublishedDestinations(),
    getPublishedPackages(),
    getPublishedGallery(),
    getPublishedTestimonials(),
  ]);

  return NextResponse.json(
    {
      settings,
      services,
      destinations,
      packages,
      gallery,
      testimonials,
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    },
  );
}
