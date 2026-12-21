const http = require('node:http')
const fs = require('node:fs')
const wifi = require('node:os').networkInterfaces().en0?.find(a => a.family === 'IPv4')
if (!wifi) {
  console.error('No IPv4 address on en0. Connect the Mac to Wi-Fi and reopen the launcher.')
  process.exit(1)
}
const host = wifi.address
const url = 'http://' + host + ':8733/'
const html = fs.readFileSync(__dirname + '/index.html')
const server = http.createServer((req, res) => {
  const path = req.url.split('?')[0]
  if(path==='/reeperfunk.png'){
    res.writeHead(200,{'Content-Type':'image/png'})
    return res.end(fs.readFileSync(__dirname+'/reeperfunk.png'))
  }
  if (!['/', '/index.html', '/check'].includes(path)) return res.writeHead(404).end()
  console.log(new Date().toLocaleTimeString(), req.socket.remoteAddress, path)
  res.writeHead(200, {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
  res.end(path === '/check' ? '<meta name="viewport" content="width=device-width"><h2>Connected to Reeperfunk</h2><a href="/">Open Reeperfunk</a>' : html)
})
server.on('error', err => {
  console.error(err.code === 'EADDRINUSE' ? 'Port 8733 is already in use. Check for an earlier radio window at ' + url : err.message)
  process.exitCode = 1
})
server.listen(8733, host, () => {
  http.get(url+'check', res => {
    res.resume()
    if (res.statusCode !== 200) return console.error('Local check failed', res.statusCode)
    console.log('\nReeperfunk · Mac connection OK. On the iPad, open Safari and enter\n\n  '+url+'check\n\nKeep this Terminal open. Press Control-C to stop.\nIncoming connections appear below.')
    require('node:child_process').spawn('open',[url])
  }).on('error', err => console.error('Mac connection failed:', err.message))
})
