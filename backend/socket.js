const { Server } = require('socket.io')

let io

function init(server) {
  io = new Server(server, {
    cors: {
      origin: [ 'http://localhost:3000', 'http://localhost:3001' ],
      methods: ['GET', 'POST']
    }
  })

  io.on('connection', (socket) => {
    socket.on('register', (userId) => {
      try {
        socket.join(`user_${userId}`)
      } catch (e) {
        // ignore
      }
    })
  })

  return io
}

function getIO() {
  if (!io) throw new Error('Socket.io not initialized')
  return io
}

module.exports = { init, getIO }
