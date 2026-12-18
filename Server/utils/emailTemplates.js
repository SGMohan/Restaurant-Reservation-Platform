const BRAND_PRIMARY = "#7c5cd6";
const BRAND_DARK = "#1f2328";
const BG_OUTER = "#eff0f4";
const TEXT_MUTED = "#7c818a";
const ICON_GRAY = "#90959d";

const escapeHtml = (value) => {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

const getFrontendBaseUrl = () => {
  const url = (process.env.FRONTEND_URL || "https://dinearea.netlify.app").trim();
  return url.replace(/\/+$/, "");
};

/**
 * Bulletproof email-safe hero icon inside concentric gray halos + baseline bar
 * (Uses nested tables & inline CSS instead of inline SVG so Gmail/Outlook render it reliably)
 */
const renderHeroBadge = (innerHtml) => `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin: 0 auto;">
    <tr>
      <td align="center" style="padding-bottom: 0;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
          <tr>
            <td align="center" valign="middle" width="168" height="168"
                style="width: 168px; height: 168px; border-radius: 999px; background-color: #f6f6f8;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
                <tr>
                  <td align="center" valign="middle" width="128" height="128"
                      style="width: 128px; height: 128px; border-radius: 999px; background-color: #ededf0;">
                    ${innerHtml}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td align="center" style="padding-top: 0;">
        <div style="width: 240px; height: 4px; background-color: ${ICON_GRAY}; border-radius: 999px; font-size: 0; line-height: 0;">&nbsp;</div>
      </td>
    </tr>
  </table>
`;

const mailIconMarkup = `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
    <tr>
      <td align="center" valign="middle" width="68" height="52"
          style="width: 68px; height: 52px; border: 3px solid ${ICON_GRAY}; border-radius: 8px; background-color: #f6f6f8;">
        <span style="font-family: Arial, Helvetica, sans-serif; font-size: 28px; font-weight: 700; color: ${ICON_GRAY}; line-height: 1;">@</span>
      </td>
    </tr>
  </table>
`;

const lockIconMarkup = `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
    <tr>
      <td align="center" style="padding-bottom: 0;">
        <div style="width: 28px; height: 20px; border: 3.5px solid ${ICON_GRAY}; border-bottom: 0; border-radius: 16px 16px 0 0; font-size: 0; line-height: 0;">&nbsp;</div>
      </td>
    </tr>
    <tr>
      <td align="center" valign="middle" width="58" height="44"
          style="width: 58px; height: 44px; border: 3.5px solid ${ICON_GRAY}; border-radius: 8px; background-color: #f6f6f8;">
        <div style="width: 8px; height: 8px; border-radius: 999px; background-color: ${ICON_GRAY}; margin: 0 auto 3px auto; font-size: 0; line-height: 0;">&nbsp;</div>
        <div style="width: 3px; height: 8px; background-color: ${ICON_GRAY}; margin: 0 auto; border-radius: 2px; font-size: 0; line-height: 0;">&nbsp;</div>
      </td>
    </tr>
  </table>
`;

const checkIconMarkup = `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
    <tr>
      <td align="center" valign="middle" width="68" height="68"
          style="width: 68px; height: 68px; border: 3.5px solid ${ICON_GRAY}; border-radius: 14px; background-color: #f6f6f8;">
        <span style="font-family: Arial, Helvetica, sans-serif; font-size: 36px; font-weight: 700; color: ${ICON_GRAY}; line-height: 1;">&#10003;</span>
      </td>
    </tr>
  </table>
`;

const renderDetailRows = (rows = []) => {
  if (!rows.length) return "";

  const rendered = rows
    .filter((row) => row && row.value !== undefined && row.value !== null && row.value !== "")
    .map(
      (row, index, arr) => `
        <tr>
          <td style="padding: 10px 16px; font-family: Arial, Helvetica, sans-serif; font-size: 13px; color: ${TEXT_MUTED}; ${
            index < arr.length - 1 ? "border-bottom: 1px solid #e9ebf0;" : ""
          } text-align: left;">
            ${escapeHtml(row.label)}
          </td>
          <td style="padding: 10px 16px; font-family: Arial, Helvetica, sans-serif; font-size: 13px; font-weight: 700; color: ${BRAND_DARK}; ${
            index < arr.length - 1 ? "border-bottom: 1px solid #e9ebf0;" : ""
          } text-align: right;">
            ${escapeHtml(row.value)}
          </td>
        </tr>
      `
    )
    .join("");

  return `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"
           style="max-width: 420px; margin: 24px auto 0 auto; background-color: #f7f8fa; border: 1px solid #eceef2; border-radius: 6px; border-collapse: separate; border-spacing: 0;">
      ${rendered}
    </table>
  `;
};

const renderBaseLayout = ({
  previewText,
  heroIconHtml,
  title,
  messageHtml,
  detailsRows = [],
  ctaText,
  ctaUrl,
  noteHtml = "",
  footerReason,
}) => {
  const baseUrl = getFrontendBaseUrl();
  const year = new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} - DineArea</title>
</head>
<body style="margin: 0; padding: 0; background-color: ${BG_OUTER}; font-family: Arial, Helvetica, sans-serif; -webkit-font-smoothing: antialiased;">
  <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; color: transparent;">
    ${escapeHtml(previewText || title)}
  </div>

  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: ${BG_OUTER}; width: 100%;">
    <tr>
      <td align="center" style="padding: 36px 16px 40px 16px;">
        <!-- Brand Header -->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width: 560px;">
          <tr>
            <td align="center" style="padding-bottom: 24px;">
              <a href="${baseUrl}" style="text-decoration: none; display: inline-block;">
                <span style="display: inline-block; font-family: Georgia, 'Times New Roman', serif; font-style: italic; font-size: 16px; color: ${BRAND_PRIMARY}; vertical-align: top; margin-right: 4px; margin-top: 2px;">The</span>
                <span style="display: inline-block; font-family: Arial, Helvetica, sans-serif; font-size: 28px; font-weight: 700; letter-spacing: 3px; color: #111827; line-height: 1;">DINEAREA</span>
                <div style="font-family: Arial, Helvetica, sans-serif; font-size: 9px; font-weight: 700; letter-spacing: 4px; color: #4b5563; text-transform: uppercase; margin-top: 4px;">
                  DINING RESERVATIONS
                </div>
              </a>
            </td>
          </tr>
        </table>

        <!-- White Card -->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"
               style="max-width: 560px; background-color: #ffffff; border-radius: 2px; box-shadow: 0 2px 10px rgba(17, 24, 39, 0.04);">
          <tr>
            <td align="center" style="padding: 44px 32px 48px 32px;">
              <!-- Hero Illustration -->
              ${renderHeroBadge(heroIconHtml)}

              <!-- Heading -->
              <h1 style="margin: 34px 0 0 0; font-family: Arial, Helvetica, sans-serif; font-size: 26px; font-weight: 700; color: ${BRAND_DARK}; line-height: 1.25;">
                ${escapeHtml(title)}
              </h1>

              <!-- Short Purple Accent Divider -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin: 16px auto 18px auto;">
                <tr>
                  <td width="38" height="2" style="width: 38px; height: 2px; background-color: ${BRAND_PRIMARY}; font-size: 0; line-height: 0;">&nbsp;</td>
                </tr>
              </table>

              <!-- Message Body -->
              <p style="margin: 0 auto; max-width: 430px; font-family: Arial, Helvetica, sans-serif; font-size: 14px; line-height: 1.7; color: ${TEXT_MUTED};">
                ${messageHtml}
              </p>

              <!-- Details Table (Optional) -->
              ${renderDetailRows(detailsRows)}

              <!-- CTA Button -->
              ${
                ctaText && ctaUrl
                  ? `
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin: 30px auto 0 auto;">
                  <tr>
                    <td align="center" bgcolor="${BRAND_PRIMARY}" style="background-color: ${BRAND_PRIMARY}; border-radius: 3px;">
                      <a href="${escapeHtml(ctaUrl)}"
                         style="display: inline-block; padding: 14px 34px; font-family: Arial, Helvetica, sans-serif; font-size: 12px; font-weight: 700; letter-spacing: 1px; color: #ffffff; text-decoration: none; text-transform: uppercase;">
                        ${escapeHtml(ctaText)}
                      </a>
                    </td>
                  </tr>
                </table>
              `
                  : ""
              }

              <!-- Subtle Extra Note (Optional) -->
              ${
                noteHtml
                  ? `
                <p style="margin: 24px auto 0 auto; max-width: 420px; font-family: Arial, Helvetica, sans-serif; font-size: 12px; line-height: 1.6; color: #9aa0a8;">
                  ${noteHtml}
                </p>
              `
                  : ""
              }
            </td>
          </tr>
        </table>

        <!-- Footer -->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width: 560px;">
          <tr>
            <td align="center" style="padding: 28px 16px 0 16px;">
              <!-- Minimalist Circular Brand Marks -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin: 0 auto 18px auto;">
                <tr>
                  <td style="padding: 0 5px;">
                    <a href="${baseUrl}" style="display: inline-block; width: 32px; height: 32px; line-height: 32px; border-radius: 999px; background-color: #d0d2d7; color: #ffffff; font-family: Arial, Helvetica, sans-serif; font-size: 13px; font-weight: 700; text-decoration: none; text-align: center;">D</a>
                  </td>
                  <td style="padding: 0 5px;">
                    <a href="${baseUrl}/restaurants" style="display: inline-block; width: 32px; height: 32px; line-height: 32px; border-radius: 999px; background-color: #d0d2d7; color: #ffffff; font-family: Arial, Helvetica, sans-serif; font-size: 13px; font-weight: 700; text-decoration: none; text-align: center;">R</a>
                  </td>
                  <td style="padding: 0 5px;">
                    <a href="${baseUrl}/my-bookings" style="display: inline-block; width: 32px; height: 32px; line-height: 32px; border-radius: 999px; background-color: #d0d2d7; color: #ffffff; font-family: Arial, Helvetica, sans-serif; font-size: 13px; font-weight: 700; text-decoration: none; text-align: center;">B</a>
                  </td>
                </tr>
              </table>

              <!-- Links -->
              <p style="margin: 0 0 12px 0; font-family: Arial, Helvetica, sans-serif; font-size: 12px; color: #8c9199;">
                <a href="${baseUrl}" style="color: ${BRAND_PRIMARY}; text-decoration: none;">Home</a>
                &nbsp;|&nbsp;
                <a href="${baseUrl}/restaurants" style="color: ${BRAND_PRIMARY}; text-decoration: none;">Restaurants</a>
                &nbsp;|&nbsp;
                <a href="${baseUrl}/my-bookings" style="color: ${BRAND_PRIMARY}; text-decoration: none;">My Bookings</a>
              </p>

              <!-- Disclaimer -->
              <p style="margin: 0 0 10px 0; font-family: Arial, Helvetica, sans-serif; font-size: 11px; line-height: 1.6; color: #6b7280;">
                ${escapeHtml(footerReason)}
              </p>

              <p style="margin: 0; font-family: Arial, Helvetica, sans-serif; font-size: 11px; color: #8a9099;">
                &copy; ${year} DineArea &nbsp;|&nbsp; Restaurant Reservation Platform
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

const forgotPasswordTemplate = ({
  name,
  email,
  resetUrl,
  requestTime,
  expiryTime,
}) => {
  const safeName = escapeHtml(name || "Valued Guest");

  return renderBaseLayout({
    previewText: "Reset your DineArea account password. This link expires in 15 minutes.",
    heroIconHtml: lockIconMarkup,
    title: "Reset Your Password",
    messageHtml: `Hello ${safeName}, we received a request to reset the password for your DineArea account. Click the button below to create a new password.`,
    detailsRows: [
      { label: "Account Email", value: email },
      { label: "Requested At", value: requestTime },
      { label: "Expires At", value: expiryTime },
    ],
    ctaText: "Reset Password",
    ctaUrl: resetUrl,
    noteHtml:
      "This password reset link will expire in <strong>15 minutes</strong>. If you did not request a password reset, you can safely ignore this email.",
    footerReason:
      "This email was sent to you by DineArea because a password reset was requested for your account.",
  });
};

const bookingConfirmationTemplate = ({
  name,
  restaurantName,
  cuisineType,
  dateTime,
  guests,
  totalPrice,
  specialRequests,
  bookingsUrl,
}) => {
  const safeName = escapeHtml(name || "Valued Guest");
  const safeRestaurant = escapeHtml(restaurantName);
  const baseUrl = getFrontendBaseUrl();

  const detailsRows = [
    { label: "Restaurant", value: restaurantName },
    { label: "Dining / Cuisine", value: cuisineType },
    { label: "Date & Time", value: dateTime },
    { label: "Guests", value: guests },
    { label: "Total Amount", value: `₹${totalPrice}` },
    { label: "Status", value: "Confirmed" },
  ];

  if (specialRequests) {
    detailsRows.push({ label: "Special Requests", value: specialRequests });
  }

  return renderBaseLayout({
    previewText: `Your table reservation at ${restaurantName} is confirmed!`,
    heroIconHtml: checkIconMarkup,
    title: "Booking Confirmed",
    messageHtml: `Thanks for reserving with DineArea, ${safeName}. Your table at <strong>${safeRestaurant}</strong> is booked. Please review your reservation details below.`,
    detailsRows,
    ctaText: "View My Bookings",
    ctaUrl: bookingsUrl || `${baseUrl}/my-bookings`,
    noteHtml:
      "Need to update your timing or guest count? Manage your reservation anytime from the My Bookings page.",
    footerReason:
      "This email was sent to you by DineArea because you made a table reservation on our platform.",
  });
};

const paymentConfirmationTemplate = ({
  name,
  restaurantName,
  dateTime,
  guests,
  totalPrice,
  bookingsUrl,
}) => {
  const safeName = escapeHtml(name || "Valued Guest");
  const safeRestaurant = escapeHtml(restaurantName);
  const baseUrl = getFrontendBaseUrl();

  return renderBaseLayout({
    previewText: `Payment received for your reservation at ${restaurantName}.`,
    heroIconHtml: mailIconMarkup,
    title: "Payment Confirmed",
    messageHtml: `Thank you, ${safeName}. Your payment has been processed successfully and your table reservation at <strong>${safeRestaurant}</strong> is now confirmed.`,
    detailsRows: [
      { label: "Restaurant", value: restaurantName },
      { label: "Date & Time", value: dateTime },
      { label: "Guests", value: guests },
      { label: "Total Paid", value: `₹${totalPrice}` },
      { label: "Payment Status", value: "Paid & Confirmed" },
    ],
    ctaText: "View My Bookings",
    ctaUrl: bookingsUrl || `${baseUrl}/my-bookings`,
    noteHtml:
      "Please keep this email as your payment receipt. We look forward to hosting you!",
    footerReason:
      "This email was sent to you by DineArea because your reservation payment was completed.",
  });
};

module.exports = {
  forgotPasswordTemplate,
  bookingConfirmationTemplate,
  paymentConfirmationTemplate,
};
