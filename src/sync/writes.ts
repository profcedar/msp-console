export type WriteRequest = {
  idempotencyKey: string;
  approvalId: string;
  externalId: string;
  sku: string;
  quantity: number;
};

export type WriteResult = { accepted: false; reason: string };

/**
 * Quantity changes are disabled in this demo.
 * A private deployment would also require an idempotency key and an approval id,
 * and would record the attempt before calling a vendor.
 */
export function requestQuantityChange(request: WriteRequest): WriteResult {
  if (!request.idempotencyKey.trim() || !request.approvalId.trim()) {
    return { accepted: false, reason: "A quantity change needs an idempotency key and an approval id." };
  }
  return { accepted: false, reason: "Quantity changes are disabled in this demo. Nothing was sent." };
}
