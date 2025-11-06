// Format time in M:SS format
export function fmt(t) {
  const m = Math.floor(t / 60).toString();
  const s = Math.floor(t % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

// Classnames utility
export function cx() {
  return Array.from(arguments).filter(Boolean).join(" ");
}

// Initialize state from localStorage
export function getFromStorage(key, defaultValue) {
  if (typeof window === "undefined") return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

// Save to localStorage
export function saveToStorage(key, value) {
  if (typeof window !== "undefined") {
    localStorage.setItem(key, JSON.stringify(value));
  }
}
