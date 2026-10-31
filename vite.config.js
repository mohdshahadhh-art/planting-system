import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'

// Store sync data outside the Vite project directory so saving state NEVER triggers HMR reloads
const CLOUD_DATA_FILE = path.join(os.tmpdir(), 'chene-plant-care-cloud-store.json')

// Real-Time Cloud Synchronization Server Plugin
function cloudSyncPlugin() {
  const sseClients = new Set()

  function loadCloudData() {
    try {
      if (fs.existsSync(CLOUD_DATA_FILE)) {
        const raw = fs.readFileSync(CLOUD_DATA_FILE, 'utf-8')
        return JSON.parse(raw)
      }
    } catch (e) {
      console.warn('[CloudSync] Error loading cloud data file:', e.message)
    }
    return null
  }

  function saveCloudData(data) {
    try {
      fs.writeFileSync(CLOUD_DATA_FILE, JSON.stringify(data, null, 2), 'utf-8')
    } catch (e) {
      console.warn('[CloudSync] Error writing cloud data file:', e.message)
    }
  }

  let cloudStore = loadCloudData() || {
    plants: null,
    activityLogs: null,
    settings: null,
    user: null,
    updatedAt: new Date().toISOString()
  }

  return {
    name: 'cloud-sync-server',
    configureServer(server) {
      // Middleware for API routes
      server.middlewares.use((req, res, next) => {
        // Enable CORS for mobile devices on local network
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }

        // 1. Real-time Server-Sent Events (SSE) stream
        if (req.url === '/api/sync/events') {
          res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'Access-Control-Allow-Origin': '*'
          })
          res.write(`data: ${JSON.stringify({ type: 'connected', updatedAt: cloudStore.updatedAt })}\n\n`)

          sseClients.add(res)
          req.on('close', () => {
            sseClients.delete(res)
          })
          return
        }

        // 2. GET current cloud data
        if (req.url === '/api/sync' && req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json')
          res.statusCode = 200
          res.end(JSON.stringify({
            success: true,
            data: cloudStore,
            updatedAt: cloudStore.updatedAt
          }))
          return
        }

        // 3. POST updated cloud data
        if (req.url === '/api/sync' && req.method === 'POST') {
          let body = ''
          req.on('data', chunk => { body += chunk })
          req.on('end', () => {
            try {
              const payload = JSON.parse(body || '{}')
              cloudStore = {
                ...cloudStore,
                ...(payload.plants !== undefined && { plants: payload.plants }),
                ...(payload.activityLogs !== undefined && { activityLogs: payload.activityLogs }),
                ...(payload.settings !== undefined && { settings: payload.settings }),
                ...(payload.user !== undefined && { user: payload.user }),
                updatedAt: new Date().toISOString()
              }
              saveCloudData(cloudStore)

              // Broadcast update to all connected mobile & desktop devices
              const broadcastMsg = `data: ${JSON.stringify({ 
                type: 'sync_update', 
                data: cloudStore, 
                senderId: payload.senderId || 'unknown',
                updatedAt: cloudStore.updatedAt 
              })}\n\n`

              for (const client of sseClients) {
                try {
                  client.write(broadcastMsg)
                } catch (err) {
                  sseClients.delete(client)
                }
              }

              res.setHeader('Content-Type', 'application/json')
              res.statusCode = 200
              res.end(JSON.stringify({ success: true, updatedAt: cloudStore.updatedAt }))
            } catch (err) {
              res.statusCode = 400
              res.end(JSON.stringify({ success: false, error: err.message }))
            }
          })
          return
        }

        // 4. Mock / Verified Google Auth API
        if (req.url === '/api/auth/google' && req.method === 'POST') {
          let body = ''
          req.on('data', chunk => { body += chunk })
          req.on('end', () => {
            try {
              const data = JSON.parse(body || '{}')
              const userProfile = {
                id: data.id || `google-user-${Date.now()}`,
                name: data.name || 'Google User',
                email: data.email || 'user@gmail.com',
                picture: data.picture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
                authProvider: 'google',
                verified: true,
                role: 'Botanical Curator',
                lastLogin: new Date().toISOString()
              }

              cloudStore.user = userProfile
              saveCloudData(cloudStore)

              res.setHeader('Content-Type', 'application/json')
              res.statusCode = 200
              res.end(JSON.stringify({ success: true, user: userProfile }))
            } catch (err) {
              res.statusCode = 400
              res.end(JSON.stringify({ success: false, error: err.message }))
            }
          })
          return
        }

        next()
      })
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    cloudSyncPlugin()
  ],
  server: {
    port: 5173,
    host: true,
    watch: {
      ignored: [
        '**/cloud-data-store.json',
        '**/.cloud-data-store.json',
        '**/cloud-data*.json',
        '**/chene-*.json'
      ]
    }
  }
})
