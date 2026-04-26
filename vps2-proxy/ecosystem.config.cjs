module.exports = {
  apps: [
    {
      name: 'vps2-proxy',
      script: 'src/server.js',
      instances: 2,           // sesuaikan dengan jumlah CPU core
      exec_mode: 'cluster',
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
      },
      // Restart otomatis jika crash
      restart_delay: 3000,
      max_restarts: 10,
      // Log
      out_file: './logs/out.log',
      error_file: './logs/error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      merge_logs: true,
    },
  ],
}
