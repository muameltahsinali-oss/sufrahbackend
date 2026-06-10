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
  depth += 1;
  notify();
}

export function endPlaceholderImagesWork() {
  depth = Math.max(0, depth - 1);
  notify();
}

export async function withPlaceholderImagesWork(task) {
  beginPlaceholderImagesWork();
  try {
    return await task();
  } finally {
    endPlaceholderImagesWork();
  }
}
