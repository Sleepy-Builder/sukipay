/** Supabase error codes in plain words, for the login and forgot password pages */
const messages: Record<string, string> = {
  invalid_credentials: "Wrong email or password. Try again.",
  user_already_exists: "This email already has an account. Log in instead.",
  weak_password: "That password is too easy to guess. Use a longer one.",
  same_password: "That is your old password. Choose a new one.",
  email_address_invalid: "That email address doesn't look right.",
  email_not_confirmed: "Open the link in your email first, then log in.",
  check_email: "Almost done. Open the link we sent to your email, then log in.",
  signup_disabled: "New accounts are closed right now.",
  otp_expired: "That code is wrong or too old. Check it, or ask for a new one.",
  over_email_send_rate_limit: "Too many emails sent. Wait a few minutes, then try again.",
  over_request_rate_limit: "Too many tries. Wait a few minutes, then try again.",
};

export const message = (code: string) => messages[code] ?? "Something went wrong. Please try again.";
