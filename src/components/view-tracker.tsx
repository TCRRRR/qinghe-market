"use client";

import { useEffect } from "react";

/** 详情页浏览计数：每个浏览器会话对同一件闲置只计一次 */
export function ViewTracker({ listingId }: { listingId: string }) {
  useEffect(() => {
    const key = `qh-viewed-${listingId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // 隐私模式下 sessionStorage 可能不可用，忽略即可
    }
    fetch(`/api/listings/${listingId}/view`, { method: "POST" }).catch(() => {});
  }, [listingId]);

  return null;
}
