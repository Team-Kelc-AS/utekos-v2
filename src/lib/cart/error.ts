export class CartError extends Error {
  constructor(
    message: string,
    public status = 422,
  ) {
    super(message);
  }
}

/** Adding is paused for this visitor until `blockedUntil` (ISO 8601). */
export class CartBlockedError extends CartError {
  constructor(public blockedUntil: string) {
    super(
      "Du kan ikke legge til flere varer akkurat nå, fordi samme vare er lagt til uvanlig mange ganger. Prøv igjen senere, eller kontakt oss.",
      429,
    );
  }
}
