// ============================================================
// SUPABASE CONFIG
// Replace the two placeholder values below with your project
// credentials. Find them in the Supabase dashboard under:
//   Project Settings → API → Project URL & anon public key
// ============================================================
const SUPABASE_URL      = 'https://zhhmeupegagjflioncbd.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpoaG1ldXBlZ2FnamZsaW9uY2JkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYyMTI1NTMsImV4cCI6MjA5MTc4ODU1M30.uK4WsY4jBqDSzkVuaWRBMXUpG7LFA6877NuQeyQtgbM';

// Creates the global `supabase` client used throughout script.js
var supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    // Disable the Web Locks API used for concurrent token refresh coordination.
    // Safe for a single-tab app — prevents Firefox lock contention errors.
    lock: async (_name, _acquireTimeout, fn) => fn(),
  }
});
