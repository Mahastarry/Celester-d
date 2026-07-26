// Prevent 'Still in CONNECTING state' and related InvalidStateError issues with WebSockets
if (typeof window !== 'undefined' && window.WebSocket) {
  const currentSend = window.WebSocket.prototype.send as any;
  if (currentSend && !currentSend.__patched) {
    const originalSend = window.WebSocket.prototype.send;
    const patchedSend = function (this: WebSocket, data: any) {
      if (this.readyState === 0) { // WebSocket.CONNECTING (0)
        const handleOpen = () => {
          try {
            if (this.readyState === 1) { // WebSocket.OPEN (1)
              originalSend.call(this, data);
            }
          } catch (err) {
            console.warn('[WebSocket Patch] Deferred message send failed:', err);
          }
        };
        this.addEventListener('open', handleOpen, { once: true });
      } else {
        try {
          originalSend.call(this, data);
        } catch (err: any) {
          if (err.name === 'InvalidStateError' || err.message?.includes('CONNECTING') || err.message?.includes('send')) {
            console.warn('[WebSocket Patch] Caught send error, deferring send on open event...');
            const handleOpenRetry = () => {
              try {
                if (this.readyState === 1) {
                  originalSend.call(this, data);
                }
              } catch (retryErr) {
                console.warn('[WebSocket Patch] Deferred retry send failed:', retryErr);
              }
            };
            this.addEventListener('open', handleOpenRetry, { once: true });
          } else {
            // If closing or closed, log it instead of throwing unhandled exceptions
            console.warn('[WebSocket Patch] Send call failed on non-ready socket:', err);
          }
        }
      }
    };
    (patchedSend as any).__patched = true;
    window.WebSocket.prototype.send = patchedSend;
  }
}

export {};
