// Decides when a push-token event means the token really changed.
//
// On iPhone, every push-token request (each registration asks for one) also fires
// the token event, even when the token is the same. Registering again on each of
// those events asks for the token again, which fires the event again: an endless
// loop. So only a different token counts. The first event is the answer to the
// app's own request, so it is only noted.
//
// Kept free of React Native imports so it can be tested with plain Node.

/** Returns a check that is true only for a token different from the last one seen. */
export function createTokenChangeFilter(): (data: unknown) => boolean {
  let last: string | undefined;
  return (data: unknown) => {
    const token = typeof data === "string" ? data : JSON.stringify(data);
    const known = last;
    last = token;
    return known !== undefined && known !== token;
  };
}
