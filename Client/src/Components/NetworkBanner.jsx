import { useEffect, useState } from "react";

/**
 * Non-intrusive connectivity banner for offline or slow network detection.
 */
const NetworkBanner = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    const connection =
      navigator.connection ||
      navigator.mozConnection ||
      navigator.webkitConnection;

    const updateConnection = () => {
      if (!connection) return;
      const slowTypes = ["slow-2g", "2g", "3g"];
      setIsSlow(
        slowTypes.includes(connection.effectiveType) ||
          Boolean(connection.saveData)
      );
    };

    if (connection) {
      updateConnection();
      connection.addEventListener("change", updateConnection);
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      if (connection) {
        connection.removeEventListener("change", updateConnection);
      }
    };
  }, []);

  if (isOnline && !isSlow) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 left-4 z-[110] max-w-xs rounded-lg px-4 py-2.5 text-xs font-medium shadow-lg border transition-all ${
        !isOnline
          ? "bg-red-600 text-white border-red-700"
          : "bg-amber-50 text-amber-900 border-amber-200"
      }`}
    >
      {!isOnline
        ? "You're offline. Showing cached content where available."
        : "Slow connection detected. Optimizing content loading."}
    </div>
  );
};

export default NetworkBanner;
