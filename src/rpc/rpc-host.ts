/**
 * Host-side RPC bridge for UXP ↔ Webview communication.
 *
 * - Receives requests from webview via window "message" event
 * - Sends responses via elem.postMessage(jsonString)
 * - Can call webview-side methods via elem.postMessage
 */
import type { RPCRequest, RPCResponse, RPCCall } from "./protocol";

export interface RPCHostOptions {
  /** The <webview> DOM element */
  elem: HTMLElement;
  /** Methods the webview can call (the api object) */
  methods: Record<string, (...args: any[]) => any>;
}

export class RPCHost {
  private elem: HTMLElement;
  private methods: Record<string, (...args: any[]) => any>;

  constructor({ elem, methods }: RPCHostOptions) {
    this.elem = elem;
    this.methods = methods;
    window.addEventListener("message", this.onMessage);
  }

  private send(msg: RPCResponse | RPCCall) {
    (this.elem as any).postMessage(JSON.stringify(msg));
  }

  private onMessage = async (e: MessageEvent) => {
    if (typeof e.data !== "string") return;
    let parsed: any;
    try {
      parsed = JSON.parse(e.data);
    } catch {
      return;
    }
    if (parsed?.__rpc !== "req") return;

    const req = parsed as RPCRequest;
    const fn = this.methods[req.method];

    if (!fn) {
      this.send({ __rpc: "res", id: req.id, error: `Unknown method: ${req.method}` });
      return;
    }

    try {
      const result = await fn(...(req.args || []));
      this.send({ __rpc: "res", id: req.id, result });
    } catch (err: any) {
      this.send({ __rpc: "res", id: req.id, error: err?.message || String(err) });
    }
  };

  /** Call a method on the webview side (fire-and-forget) */
  callWebview(method: string, ...args: any[]) {
    this.send({ __rpc: "call", method, args });
  }

  destroy() {
    window.removeEventListener("message", this.onMessage);
  }
}
