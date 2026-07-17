/** Client score helper used by LocalStorage high-score upserts. */
export function computeScoreClient(wpm: number, accuracy: number, correctChars: number): number {
  return Math.round(wpm * (accuracy / 100) * 10 + correctChars * 0.25);
}
