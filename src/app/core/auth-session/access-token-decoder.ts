import { AccessTokenClaims } from './access-token-claims';

/** Reads the claims of a JWT WITHOUT checking its signature (the gateway and the services do). */
export class AccessTokenDecoder {
  static decode(token: string): AccessTokenClaims | null {
    try {
      const payload = token.split('.')[1];
      if (!payload) return null;
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
      return JSON.parse(atob(padded)) as AccessTokenClaims;
    } catch {
      return null;
    }
  }
}
