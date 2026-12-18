import { useEffect, useState } from "react";

/**
 * Prevents loader flicker on fast connections by only showing after a brief delay.
 */
export const PageFallback = () => {
  const [showSpinner, setShowSpinner] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowSpinner(true), 180);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4">
      <div className="fixed top-0 left-0 right-0 h-0.5 bg-gray-100 z-[120] overflow-hidden">
        <div className="h-full w-1/3 bg-black animate-loading-bar" />
      </div>
      {showSpinner && (
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-gray-200 border-t-black" />
          <p className="text-xs text-gray-500">Loading DineArea...</p>
        </div>
      )}
    </div>
  );
};

export const DiningCardSkeleton = () => (
  <div className="rounded-2xl bg-white shadow-md overflow-hidden animate-pulse">
    <div className="aspect-[4/3] bg-gray-200" />
    <div className="p-4 md:p-5 space-y-3">
      <div className="flex justify-between items-center gap-2">
        <div className="h-6 bg-gray-200 rounded w-2/3" />
        <div className="h-4 bg-gray-200 rounded w-10" />
      </div>
      <div className="h-4 bg-gray-200 rounded w-5/6" />
      <div className="flex justify-between items-center pt-1">
        <div className="h-5 bg-gray-200 rounded w-16" />
        <div className="h-8 bg-gray-200 rounded w-24" />
      </div>
    </div>
  </div>
);

export const BookingsSkeleton = () => (
  <div className="min-h-screen">
    <div className="pt-28 md:pt-32 px-4 md:px-8 lg:px-16 xl:px-24 pb-8 bg-white">
      <div className="h-10 w-56 bg-gray-200 rounded animate-pulse" />
      <div className="h-4 w-96 max-w-full bg-gray-200 rounded animate-pulse mt-3" />
    </div>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 pb-16 space-y-4">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="border-b border-gray-200 py-6 px-4 flex flex-col md:flex-row justify-between gap-4 animate-pulse"
        >
          <div className="flex gap-4 flex-1">
            <div className="w-32 h-24 bg-gray-200 rounded-lg shrink-0" />
            <div className="space-y-2 flex-1 max-w-sm">
              <div className="h-5 bg-gray-200 rounded w-2/3" />
              <div className="h-3 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-200 rounded w-1/3" />
            </div>
          </div>
          <div className="h-4 bg-gray-200 rounded w-36 self-center" />
          <div className="h-8 bg-gray-200 rounded w-28 self-center" />
        </div>
      ))}
    </div>
  </div>
);

export const RetryBanner = ({ message, onRetry }) => (
  <div className="rounded-lg border border-red-200 bg-red-50 px-5 py-4 text-center max-w-lg mx-auto my-6">
    <p className="text-sm text-red-700 mb-3">{message}</p>
    <button
      type="button"
      onClick={onRetry}
      className="px-4 py-1.5 text-xs font-medium bg-black text-white rounded-full hover:opacity-90 transition-opacity cursor-pointer"
    >
      Retry
    </button>
  </div>
);
