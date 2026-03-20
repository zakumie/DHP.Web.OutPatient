/**
 * Format seconds into MM:SS display format.
 *
 * @param seconds - Duration in seconds
 * @returns Formatted string like "02:34" or "1:02:34" for hours
 *
 * @example
 * formatDuration(0)     // "00:00"
 * formatDuration(65)    // "01:05"
 * formatDuration(3661)  // "1:01:01"
 */
export function formatDuration(seconds: number): string {
  if (seconds < 0 || !Number.isFinite(seconds)) {
    return '00:00';
  }

  const totalSeconds = Math.floor(seconds);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  const pad = (n: number): string => n.toString().padStart(2, '0');

  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(secs)}`;
  }

  return `${pad(minutes)}:${pad(secs)}`;
}
