import { appendResponseHeader, type HTTPEvent } from "vinxi/http";

type SsrRequestEvent = {
  nativeEvent: HTTPEvent & { node: { res: { headersSent: boolean; writableEnded: boolean } } };
};

const forwarded = new WeakMap<object, WeakSet<Response>>();

export function canForwardCookies(event: unknown): boolean {
  const response = (event as SsrRequestEvent | undefined)?.nativeEvent?.node?.res;
  return Boolean(response && !response.headersSent && !response.writableEnded);
}

export function propagateSetCookies(event: object, response: Response): void {
  const cookies = response.headers.getSetCookie();
  if (!cookies.length) return;
  if (!canForwardCookies(event)) throw new Error("Cannot forward authentication cookies after response headers are sent");
  let seen = forwarded.get(event);
  if (!seen) {
    seen = new WeakSet();
    forwarded.set(event, seen);
  }
  if (seen.has(response)) return;
  for (const cookie of cookies) appendResponseHeader((event as SsrRequestEvent).nativeEvent, "Set-Cookie", cookie);
  seen.add(response);
}
