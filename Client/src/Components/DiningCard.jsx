import { memo, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import PropTypes from "prop-types";
import { useApp } from "../Context/AppContext";
import { optimizeImageUrl } from "../utils/image";

const getStableRating = (id = "") => {
  if (!id) return 4.5;
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) % 1000;
  }
  const rating = 3.5 + (hash % 4) * 0.5;
  return Math.min(rating, 5.0);
};

/**
 * Dining Card Component
 * Displays individual restaurant/dining information
 */
const DiningCard = memo(({ dining, index }) => {
  const { CURRENCY } = useApp();
  const navigate = useNavigate();

  const {
    _id,
    restaurant = {},
    images = [],
    priceRange = "",
  } = dining || {};

  const displayRating = useMemo(() => getStableRating(_id), [_id]);
  const displayName = restaurant?.name || "Restaurant Name Not Available";
  const displayAddress = restaurant?.address || "Address not available";
  const displayCity = restaurant?.city || "City not available";
  const cardImage = optimizeImageUrl(images?.[0], 640) || assets.placeholderImage;

  return (
    <Link
      to={`/dinings/${_id}`}
      onClick={() => window.scrollTo(0, 0)}
      className="block h-full rounded-2xl bg-white shadow-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-opacity-50"
    >
      {/* Image with badge */}
      <div className="relative aspect-[4/3] rounded-t-2xl overflow-hidden bg-gray-100">
        <img
          src={cardImage}
          alt={displayName}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover"
        />

        {index % 2 !== 0 && (
          <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-xs font-semibold text-gray-700 px-3 py-1 rounded-full shadow-sm">
            Best Dining
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4 md:p-5">
        <div className="flex items-center justify-between mb-1.5">
          <h3 className="text-xl md:text-2xl font-medium text-gray-900 line-clamp-1 font-playfair">
            {displayName}
          </h3>
          <div className="flex items-center gap-1 text-sm font-medium text-gray-700 shrink-0">
            <img src={assets.starIconFilled} alt="star" className="w-4 h-4" />
            <span>{displayRating.toFixed(1)}</span>
          </div>
        </div>

        <div className="flex items-start gap-1 text-sm text-gray-600 mb-3">
          <img
            src={assets.locationIcon}
            alt="location"
            className="w-4 h-4 mt-0.5 shrink-0"
          />
          <span className="font-medium line-clamp-1">
            {displayAddress}, {displayCity}
          </span>
        </div>

        <div className="flex justify-between items-center pt-1">
          <div className="flex items-baseline">
            <span className="text-base md:text-lg text-gray-800">
              {CURRENCY} {priceRange || "Price not available"}
            </span>
          </div>

          <button
            type="button"
            className="px-3 py-1.5 md:px-4 md:py-2 text-sm font-medium bg-gray-50 hover:bg-gray-200 hover:cursor-pointer text-gray-800 border border-gray-100 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              navigate(`/dinings/${_id}`);
              window.scrollTo(0, 0);
            }}
          >
            Book Now
          </button>
        </div>
      </div>
    </Link>
  );
});

DiningCard.displayName = "DiningCard";

DiningCard.propTypes = {
  dining: PropTypes.shape({
    _id: PropTypes.string,
    restaurant: PropTypes.shape({
      _id: PropTypes.string,
      name: PropTypes.string,
      address: PropTypes.string,
      city: PropTypes.string,
      rating: PropTypes.number,
    }),
    images: PropTypes.arrayOf(PropTypes.string),
    rating: PropTypes.number,
    priceRange: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }),
  index: PropTypes.number,
};

export default DiningCard;
