/**
 * PM2 Ecosystem Configuration for Bank Mitro
 * Production-ready process management
 */

module.exports = {
  apps: [{
    // Application Name
    name: 'bank-mitro',
    
    // Entry Point
    script: './dist/server.bundle.cjs',
    
    // Cluster Mode (multiple instances)
    instances: 2,
    exec_mode: 'cluster',
    
    // Environment Variables
    env: {
      NODE_ENV: 'production',
      PORT: 3000,
    },
    
    // Logging
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    
    // Memory Management
    max_memory_restart: '1G',
    
    // Restart Behavior
    autorestart: true,
    watch: false,
    max_restarts: 10,
    min_uptime: '10s',
    restart_delay: 4000,
    
    // Graceful Shutdown
    kill_timeout: 5000,
    listen_timeout: 3000,
    shutdown_with_message: true,
    
    // Process Management
    wait_ready: true,
    
    // Monitoring
    instance_var: 'INSTANCE_ID',
  }],
  
  // Deployment Configuration (optional)
  deploy: {
    production: {
      user: 'deploy',
      host: '82.112.230.212',
      ref: 'origin/main',
      repo: 'git@github.com:yourusername/bank-mitro.git',
      path: '/var/www/bank-mitro',
      'post-deploy': 'npm install && npm run build && pm2 reload ecosystem.config.cjs --env production',
      'pre-setup': 'apt-get install git',
    },
  },
};
