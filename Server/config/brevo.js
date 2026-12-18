require("dotenv").config();

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

const normalizeEnvValue = (value) => {
  if (!value) return "";
  return value.trim().replace(/^["']|["']$/g, "").trim();
};

const sendEmail = async (mailOptions) => {
  try {
    const apiKey = normalizeEnvValue(process.env.BREVO_API_KEY);
    if (!apiKey) {
      throw new Error("BREVO_API_KEY is missing from environment variables");
    }

    const senderEmail = normalizeEnvValue(
      mailOptions.from?.email ||
        mailOptions.from?.address ||
        process.env.EMAIL_FROM
    );
    if (!senderEmail) {
      throw new Error("EMAIL_FROM is missing from environment variables");
    }

    const senderName = mailOptions.from?.name || "DineArea";

    const recipients = Array.isArray(mailOptions.to)
      ? mailOptions.to.map((r) => (typeof r === "string" ? { email: r } : r))
      : [{ email: mailOptions.to }];

    const payload = {
      sender: {
        name: senderName,
        email: senderEmail,
      },
      to: recipients,
      subject: mailOptions.subject,
      htmlContent: mailOptions.html,
    };

    if (mailOptions.text) {
      payload.textContent = mailOptions.text;
    }

    if (mailOptions.headers) {
      payload.headers = mailOptions.headers;
    }

    console.log(
      `Attempting to send email via Brevo API to: ${recipients
        .map((r) => r.email)
        .join(", ")}`
    );

    const response = await fetch(BREVO_API_URL, {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      console.error("Brevo API ERROR:", {
        statusCode: response.status,
        body: data ? JSON.stringify(data) : response.statusText,
      });
      throw new Error(
        data?.message || `Brevo API request failed with status ${response.status}`
      );
    }

    console.log(
      `Email sent successfully via Brevo! Message ID: ${data?.messageId}`
    );
    return data;
  } catch (error) {
    console.error("Brevo Email ERROR:", error.message);
    throw error;
  }
};

module.exports = sendEmail;
