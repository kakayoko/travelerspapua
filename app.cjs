// Entry point for cPanel "Setup Node.js App" (Phusion Passenger).
// Passenger loads the startup file via CommonJS require(), so this .cjs wrapper
// ensures the working directory and NODE_ENV are set before importing the ESM bundle.
process.chdir(__dirname);
process.env.NODE_ENV = process.env.NODE_ENV || 'production';

import('./dist/server.mjs').catch((err) => {
  console.error('[cpanel] Failed to start server:', err);
  process.exit(1);
});
