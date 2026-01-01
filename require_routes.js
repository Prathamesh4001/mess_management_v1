// require_routes.js
console.log('TEST: require_routes start');
try {
  const r = require('./routes/auth.routes');
  console.log('TEST: require_routes returned. typeof:', typeof r);
  if (r && typeof r === 'object') {
    console.log('TEST: route keys:', Object.keys(r).slice(0,10));
  }
} catch (e) {
  console.error('TEST: require_routes threw:', e && (e.stack || e.message));
}
console.log('TEST: done');
