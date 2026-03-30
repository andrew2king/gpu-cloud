const { createProxyMiddleware } = require('http-proxy-middleware');

console.log('[PROXY] Loading proxy middleware...');

module.exports = function (app) {
  console.log('[PROXY] Setting up proxy middleware...');
  
  // 添加一个测试路由，验证代理是否工作
  app.get('/api/proxy-test', (req, res) => {
    console.log('[PROXY-TEST] Direct test route hit');
    res.status(200).json({ status: 'OK', message: 'Proxy test route works' });
  });
  
  // 处理所有API路由的代理
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'http://localhost:8000',
      changeOrigin: true,
      secure: false,
      logLevel: 'debug',
      onProxyReq: (proxyReq, req, res) => {
        // 添加调试日志
        console.log(`[PROXY] Forwarding API request to: ${proxyReq.protocol}//${proxyReq.host}${proxyReq.path}`);
        console.log(`[PROXY] Original API request path: ${req.path}`);
        console.log(`[PROXY] API request method: ${req.method}`);
        if (req.body) {
          console.log(`[PROXY] API request body:`, JSON.stringify(req.body, null, 2));
        }
      },
      onProxyRes: (proxyRes, req, res) => {
        // 添加调试日志
        console.log(`[PROXY] Received API response with status: ${proxyRes.statusCode}`);
        console.log(`[PROXY] API response headers:`, JSON.stringify(proxyRes.headers, null, 2));
      },
      onError: (err, req, res) => {
        console.error('[PROXY] API Error:', err);
        res.status(500).send('Proxy Error');
      }
    })
  );
  
  console.log('[PROXY] Proxy middleware setup complete');
};