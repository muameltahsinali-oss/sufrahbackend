import { isSmartPlaceholderImagesEnabled } from "./placeholderImages.shared";

const listeners = new Set();
let depth = 0;

function notify() {
  const busy = depth > 0;
  for (const listener of listeners) {
    listener(busy);
  }
}

export function isPlaceholderImagesBusy() {
  return depth > 0;
}

export function subscribePlaceholderImagesBusy(listener) {
  listeners.add(listener);
  listener(depth > 0);
  return () => listeners.delete(listener);
}

export function beginPlaceholderImagesWork() {
  if (!isSmartPlaceholderImagesEnabled()) return;
  depth += 1;
  notify();
}

export function endPlaceholderImagesWork() {
  if (!isSmartPlaceholderImagesEnabled()) return;
  depth = Math.max(0, depth - 1);
  notify();
}

export async function withPlaceholderImagesWork(task) {
  if (!isSmartPlaceholderImagesEnabled()) {
    return task();
  }
  beginPlaceholderImagesWork();
  try {
    return await task();
  } finally {
    endPlaceholderImagesWork();
  }
}
