/**
 * emailService.js
 * ─────────────────────────────────────────────────────────────────
 * RealXR — Web3Forms Integration Service
 * Dispatches student join applications directly to club leadership
 * via Web3Forms without needing an external backend or database server.
 * ─────────────────────────────────────────────────────────────────
 */

const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || "";

/**
 * Checks if Web3Forms is configured with an active access key.
 */
export const isEmailConfigured = () => Boolean(ACCESS_KEY.trim());

/**
 * Sends a student application to the club inbox via Web3Forms.
 *
 * @param {Object} formData
 * @param {string} formData.name - Applicant full name
 * @param {string} formData.branch - Department & Year
 * @param {string} formData.email - Email address
 * @param {string} [formData.phone] - Contact number
 * @param {string[]} [formData.interests] - Selected disciplines
 * @param {string} [formData.message] - Note or motivation
 * @returns {Promise<{ success: boolean, simulated?: boolean, message: string }>}
 */
export const sendJoinApplication = async (formData) => {
  const { name, branch, email, phone, interests = [], message } = formData;

  if (!name?.trim() || !branch?.trim() || !email?.trim()) {
    throw new Error("Please provide your name, branch & year, and email address.");
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    throw new Error("Please enter a valid email address.");
  }

  if (!isEmailConfigured()) {
    console.warn(
      "[Web3Forms] VITE_WEB3FORMS_ACCESS_KEY is not configured in .env. Simulating successful submission in dev mode."
    );
    await new Promise((resolve) => setTimeout(resolve, 800));
    return {
      success: true,
      simulated: true,
      message:
        "Application submitted (dev mode — add VITE_WEB3FORMS_ACCESS_KEY in .env for live email delivery).",
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  const payload = {
    access_key: ACCESS_KEY.trim(),
    subject: `New RealXR Application: ${name.trim()} (${branch.trim()})`,
    from_name: "RealXR Join Form",
    name: name.trim(),
    branch_year: branch.trim(),
    email: email.trim(),
    replyto: email.trim(),
    phone_number: phone?.trim() || "Not provided",
    interests: interests.length > 0 ? interests.join(", ") : "General Exploration",
    message: message?.trim() || "No specific message provided.",
    submitted_at: new Date().toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata",
    }),
    botcheck: "",
  };

  try {
    const response = await fetch(WEB3FORMS_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Failed to dispatch your application. Please try again."
      );
    }

    return {
      success: true,
      message: "Application successfully submitted!",
    };
  } catch (err) {
    if (err.name === "AbortError") {
      throw new Error(
        "The form server took too long to respond. Please check your connection and try again.",
        { cause: err }
      );
    }
    throw new Error(
      err?.message || "Failed to dispatch your application. Please try again.",
      { cause: err }
    );
  } finally {
    clearTimeout(timeoutId);
  }
};
