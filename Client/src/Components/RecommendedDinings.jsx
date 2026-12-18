import { useMemo } from "react";
import DiningCard from "./DiningCard";
import { useApp } from "../Context/AppContext";

/**
 * Component that displays recommended dining options based on user's recent searches
 */
const RecommendDinings = () => {
  const { dinings, searchRestaurants } = useApp();

  const recentCities = useMemo(
    () => [...new Set(searchRestaurants.map((search) => search.city).filter(Boolean))],
    [searchRestaurants]
  );

  const recommended = useMemo(() => {
    if (!recentCities.length || !dinings.length) return [];

    const filtered = dinings.filter((dining) =>
      recentCities.includes(dining.restaurant?.city)
    );

    filtered.sort((a, b) => {
      const aIndex = searchRestaurants.findLastIndex(
        (search) => search.city === a.restaurant?.city
      );
      const bIndex = searchRestaurants.findLastIndex(
        (search) => search.city === b.restaurant?.city
      );
      return bIndex - aIndex;
    });

    return filtered;
  }, [dinings, searchRestaurants, recentCities]);

  if (!recommended.length || !recentCities.length) return null;

  return (
    <section className="w-full bg-slate-50 py-8 md:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-5xl md:text-4xl font-semibold font-playfair text-gray-900 mb-4">
            Popular And Trending Dinings
          </h2>
          <p className="text-md text-gray-600 max-w-2xl mx-auto">
            Based on your searches, we found these restaurants matching your
            preferences in {recentCities.join(", ")}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-6">
          {recommended.slice(0, 3).map((dining, index) => (
            <div key={dining._id} className="max-w-xs">
              <DiningCard dining={dining} index={index} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default RecommendDinings;
