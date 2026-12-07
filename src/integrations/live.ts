/** Live adapters are not part of this demo. Calling this does not open a connection. */
export function connectLive(): never {
  throw new Error("Live vendor adapters are not included in this demo. Nothing was contacted.");
}
