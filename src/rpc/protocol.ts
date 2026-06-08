/**
 * Shared RPC protocol types for UXP ↔ Webview communication.
 * All messages are JSON-stringified before sending via postMessage.
 */

/** Webview → Host: request to call a host method */
export interface RPCRequest {
  __rpc: "req";
  id: string;
  method: string;
  args: any[];
}

/** Host → Webview: response to a request */
export interface RPCResponse {
  __rpc: "res";
  id: string;
  result?: any;
  error?: string;
}

/** Host → Webview: call a webview method (fire-and-forget) */
export interface RPCCall {
  __rpc: "call";
  method: string;
  args: any[];
}

export type RPCMessage = RPCRequest | RPCResponse | RPCCall;

export function isRPCMessage(data: any): data is RPCMessage {
  return data && typeof data.__rpc === "string";
}
