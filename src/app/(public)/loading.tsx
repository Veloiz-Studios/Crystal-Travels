import { CrystalRouteLoaderCard } from '@/components/motion/RouteTransitionLoader';

export default function PublicSegmentLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#FAF8F3] px-4 py-16">
      <CrystalRouteLoaderCard
        routeTitle="Syncing Concierge Route"
        progress={68}
        statusText="Preparing Page"
      />
    </div>
  );
}
