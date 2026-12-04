/** Short name of the browser, sent as deviceName (shown later in the list of connected devices). */
export class BrowserName {
  static current(): string {
    if (typeof navigator === 'undefined') return 'Console web';
    const ua = navigator.userAgent;
    if (ua.includes('Edg/')) return 'Console Edge';
    if (ua.includes('Firefox/')) return 'Console Firefox';
    if (ua.includes('Chrome/')) return 'Console Chrome';
    if (ua.includes('Safari/')) return 'Console Safari';
    return 'Console web';
  }
}
