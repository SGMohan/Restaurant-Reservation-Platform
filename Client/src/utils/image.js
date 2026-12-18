/**
 * Optimizes Cloudinary image URLs on the fly using f_auto,q_auto and max width
 * so browsers receive compact WebP/AVIF images instead of multi-MB PNGs.
 * Leaves non-Cloudinary URLs untouched.
 */
export const optimizeImageUrl = (url, width = 800) => {
  if (!url || typeof url !== "string") return url;
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }
  // Avoid double-transforming if transformations are already present
  if (/\/upload\/[^/]*(f_auto|q_auto|w_\d+)/.test(url)) {
    return url;
  }
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width},c_limit/`);
};
