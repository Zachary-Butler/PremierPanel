/**
 * Webview-side RPC bridge for UXP ↔ Webview communication.
 *
 * - Sends requests to host via uxpHost.postMessage(jsonString)
 * - Receives responses via window "message" event
 * - Handles incoming host→webview calls
 */

// Inline protocol types (shared with host, but webview has separate build)
interface RPCRequest {
  __rpc: "req";
  id: string;
  method: string;
  args: any[];
}
interface RPCResponse {
  __rpc: "res";
  id: string;
  result?: any;
  error?: string;
}
interface RPCCall {
  __rpc: "call";
  method: string;
  args: any[];
}

type PendingResolver = {
  resolve: (value: any) => void;
  reject: (error: Error) => void;
};

let idCounter = 0;
function nextId(): string {
  return `rpc_${++idCounter}_${Date.now()}`;
}

const pending = new Map<string, PendingResolver>();
let webviewHandlers: Record<string, (...args: any[]) => any> = {};

// Single global listener for all incoming messages
window.addEventListener("message", (e: MessageEvent) => {
  if (typeof e.data !== "string") return;
  let parsed: any;
  try {
    parsed = JSON.parse(e.data);
  } catch {
    return;
  }

  // Response to a pending request
  if (parsed?.__rpc === "res") {
    const res = parsed as RPCResponse;
    const entry = pending.get(res.id);
    if (!entry) return;
    pending.delete(res.id);
    if (res.error) {
      entry.reject(new Error(res.error));
    } else {
      entry.resolve(res.result);
    }
    return;
  }

  // Incoming call from host
  if (parsed?.__rpc === "call") {
    const call = parsed as RPCCall;
    const fn = webviewHandlers[call.method];
    if (fn) {
      fn(...(call.args || []));
    }
  }
});

/** Call a method on the host side. Returns a promise with the result. */
export function callHost(method: string, ...args: any[]): Promise<any> {
  const id = nextId();
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    const msg: RPCRequest = { __rpc: "req", id, method, args };
    (window as any).uxpHost.postMessage(JSON.stringify(msg));
  });
}

/** Register handlers that the host can call on the webview */
export function exposeToHost(handlers: Record<string, (...args: any[]) => any>) {
  webviewHandlers = handlers;
}

/** Create a typed API proxy where every property call becomes an RPC request */
export function createAPIProxy<T extends Record<string, (...args: any[]) => any>>(): T {
  return new Proxy({} as T, {
    get: (_target, method: string) => {
      return (...args: any[]) => callHost(method, ...args);
    },
  });
}
