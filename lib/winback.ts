const storageKey = "cp_winback";
const tokenPattern = /^[a-f0-9]{64}$/;

// The win-back email lands on /pricing/?winback=... Sign-in hops through
// /account/, so the token has to survive that navigation.
export function readStoredWinback() {
  if (typeof window === "undefined") return null;
  const fromUrl = new URLSearchParams(window.location.search).get("winback");
  if (fromUrl && tokenPattern.test(fromUrl)) {
    localStorage.setItem(storageKey, fromUrl);
    sessionStorage.setItem(storageKey, fromUrl);
    return fromUrl;
  }
  const stored = localStorage.getItem(storageKey) ?? sessionStorage.getItem(storageKey);
  return stored && tokenPattern.test(stored) ? stored : null;
}
