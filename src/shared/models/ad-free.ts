import { and, asc, eq, inArray } from 'drizzle-orm';

import { db } from '@/core/db';
import { order } from '@/config/db/schema';

import { OrderStatus } from './order';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Far-future date used for lifetime / permanent ad-free passes */
const LIFETIME_EXPIRES_AT = new Date('9999-12-31T23:59:59.999Z');

/**
 * Product IDs from pricing.json that unlock ad-free browsing.
 * `0` means permanent (no expiry). Legacy time-limited products kept for existing orders.
 */
export const AD_FREE_PRODUCTS: Record<string, number> = {
  'adfree-lifetime': 0,
  'adfree-monthly': 30,
  'adfree-yearly': 365,
};

export function isAdFreeProductId(productId?: string | null): boolean {
  return !!productId && productId in AD_FREE_PRODUCTS;
}

function resolveValidDays(
  productId: string,
  storedValidDays?: number | null
): number {
  const fallback = AD_FREE_PRODUCTS[productId];
  if (fallback === undefined) return 0;
  // Lifetime products always stay permanent even if stored days are missing
  if (fallback === 0) return 0;
  if (storedValidDays && storedValidDays > 0) return storedValidDays;
  return fallback;
}

/**
 * Returns when the user's ad-free pass expires, or null if they never bought one.
 * Lifetime purchases never expire. Repeat time-limited purchases extend the pass.
 */
export async function getAdFreeExpiresAt(
  userId?: string | null
): Promise<Date | null> {
  if (!userId) return null;

  const paidOrders = await db()
    .select({
      productId: order.productId,
      paidAt: order.paidAt,
      createdAt: order.createdAt,
      validDays: order.creditsValidDays,
    })
    .from(order)
    .where(
      and(
        eq(order.userId, userId),
        eq(order.status, OrderStatus.PAID),
        inArray(order.productId, Object.keys(AD_FREE_PRODUCTS))
      )
    )
    .orderBy(asc(order.createdAt));

  let expiresAt = 0;
  for (const row of paidOrders) {
    const productId = row.productId as string;
    const days = resolveValidDays(productId, row.validDays);

    // Permanent pass
    if (days === 0) {
      return LIFETIME_EXPIRES_AT;
    }

    const startedAt = new Date(row.paidAt || row.createdAt).getTime();
    if (Number.isNaN(startedAt)) continue;

    expiresAt = Math.max(expiresAt, startedAt) + days * DAY_MS;
  }

  return expiresAt > 0 ? new Date(expiresAt) : null;
}

export async function userHasAdFreeAccess(
  userId?: string | null
): Promise<boolean> {
  const expiresAt = await getAdFreeExpiresAt(userId);
  return !!expiresAt && expiresAt.getTime() > Date.now();
}
