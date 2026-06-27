"use client";

import { useEffect } from "react";

let lockCount = 0;
/** @type {string | null} */
let savedOverflow = null;

function applyUnlockedOverflow() {
  if (savedOverflow) {
    document.body.style.overflow = savedOverflow;
  } else {
    document.body.style.removeProperty("overflow");
  }
  savedOverflow = null;
}

/** @returns {() => void} release function */
export function lockBodyScroll() {
  if (typeof document === "undefined") return () => {};

  lockCount += 1;
  if (lockCount === 1) {
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;
    unlockBodyScroll();
  };
}

export function unlockBodyScroll() {
  if (typeof document === "undefined") return;
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0 && savedOverflow !== null) {
    applyUnlockedOverflow();
  }
}

/** Clear stale inline lock when no active holders remain (modal race recovery). */
export function reconcileBodyScrollLock() {
  if (typeof document === "undefined") return;
  if (lockCount === 0 && document.body.style.overflow === "hidden") {
    document.body.style.removeProperty("overflow");
    savedOverflow = null;
  }
}

export function getBodyScrollLockCount() {
  return lockCount;
}

export function useBodyScrollLock(enabled) {
  useEffect(() => {
    if (!enabled) return undefined;
    return lockBodyScroll();
  }, [enabled]);
}
