import { useEffect, useRef } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// WebOTP: on Android Chrome the browser can read the incoming SMS itself and
// hand us the code, so the user never leaves the dialog. It only fires when the
// message ends with a line like `@panel.example.com #123456` — the origin must
// match the page, so the SMS template is a backend concern.
//
// Everywhere else this is a no-op; the `autocomplete="one-time-code"` on the
// inputs still gets iOS to offer the code above the keyboard.
// ─────────────────────────────────────────────────────────────────────────────

type OtpCredential = Credential & { code?: string };

export function useWebOtp(onCode: (code: string) => void, enabled = true) {
  const onCodeRef = useRef(onCode);
  onCodeRef.current = onCode;

  useEffect(() => {
    if (!enabled) return undefined;
    if (typeof window === 'undefined' || !('OTPCredential' in window)) return undefined;

    const controller = new AbortController();

    navigator.credentials
      .get({ otp: { transport: ['sms'] }, signal: controller.signal } as CredentialRequestOptions)
      .then((credential) => {
        const code = (credential as OtpCredential | null)?.code;
        if (code) onCodeRef.current(code);
      })
      // Aborted (dialog closed / code re-issued) or the user dismissed the prompt.
      .catch(() => {});

    return () => controller.abort();
  }, [enabled]);
}
