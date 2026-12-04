/**
 * Converts a duration string (e.g., "1h 22min 3sec") to HH:MM:SS format.
 * @param timeStr - The duration string to format.
 * @returns A string in the format HH:MM:SS.
 */
export function formatTimeToHHMMSS(timeStr: string): string {
  const pad = (num: number): string => num.toString().padStart(2, '0');

  const h = timeStr.match(/(\d+)\s*h/)?.[1] || '0';
  const m = timeStr.match(/(\d+)\s*mi?n?/)?.[1] || '0';
  const s = timeStr.match(/(\d+)\s*se?c?/)?.[1] || '0';

  return `${pad(+h)}:${pad(+m)}:${pad(+s)}`;
}

/**
 * Converts a time string (HH:MM:SS or duration format) to total seconds.
 * @param time - The time string to convert.
 * @returns The total number of seconds.
 */
export function timeToSeconds(time: string): number {
  const normalized = /[a-zA-Z]/.test(time) ? formatTimeToHHMMSS(time) : time;

  return normalized
    .split(':')
    .reverse()
    .reduce((total, unit, index) => total + parseInt(unit, 10) * 60 ** index, 0);
}

export function secondsToHhMmSs(seconds: number): string {
  return [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), Math.floor(seconds % 60)]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}