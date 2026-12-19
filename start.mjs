import { createServer } from 'node:net'
function freePort(port) {
  return new Promise((resolve, reject) => {
    const probe = createServer()
    probe.once('error', reject)
    probe.listen(port, '127.0.0.1', () => {
      const actual = probe.address().port
      probe.close(() => resolve(String(actual)))
    })
  })
}
const apiPort = await freePort(8000).catch(() => freePort(0))
process.env.EDUSPACE_API_PORT = apiPort
console.log('API: http://127.0.0.1:' + apiPort + '/docs')
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
process.env.PYTHONUTF8 = '1'
const win = process.platform === 'win32'
const python = resolve(win ? '.venv/Scripts/python.exe' : '.venv/bin/python')
const vite = resolve('frontend/node_modules/vite/bin/vite.js')
function run(cmd, args, cwd = '.') {
  const result = spawnSync(cmd, args, { cwd, stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status || 1)
}
if (!existsSync(python)) {
  const dir = join(process.env.USERPROFILE || '.', 'AppData', 'Local', 'Programs', 'Python')
  const local = win && existsSync(dir) ? readdirSync(dir).filter(x => /^Python3\d+$/.test(x))
    .sort().reverse().map(x => join(dir, x, 'python.exe')) : []
  const candidates = win ? [...local, 'py', 'python'] : ['python3', 'python']
  const chosen = candidates.find(cmd => spawnSync(cmd, ['-c', 'import sys; sys.exit(sys.version_info < (3,11))'], {stdio:'ignore'}).status === 0)
  if (!chosen) throw Error('Установите Python 3.11+ и перезапустите VS Code.')
  run(chosen, ['-m', 'venv', '.venv'])
}
function install(file, marker, callback) {
  const hash = createHash('sha256').update(readFileSync(file)).digest('hex')
  if (existsSync(marker) && readFileSync(marker,'utf8') === hash) return
  callback()
  writeFileSync(marker, hash)
}
install('backend/requirements.txt', '.venv/.requirements', () =>
  run(python, ['-m', 'pip', 'install', '-r', 'backend/requirements.txt']))
install('frontend/package-lock.json', 'frontend/node_modules/.eduspace', () =>
  run(process.execPath, [process.env.npm_execpath, 'ci', '--no-audit', '--no-fund'], 'frontend'))
if (!existsSync('backend/app.db') && !existsSync('backend/.env') && !process.env.DATABASE_URL)
  run(python, ['-m', 'app.database.init_db'], 'backend')

const children = []
let stopping = false
function stop(code) {
  if (stopping) return
  stopping = true
  process.exitCode = code
  for (const child of children) if (child.exitCode === null) child.kill()
}
for (const signal of ['SIGINT','SIGTERM']) process.on(signal, () => stop(0))
function serve(cmd, args, cwd) {
  const child = spawn(cmd, args, {cwd, stdio:'inherit'})
  children.push(child)
  child.on('error', err => { console.error(err); stop(1) })
  child.on('exit', code => stop(code ?? 1))
}
serve(python, ['-m','uvicorn','app.main:app','--host','127.0.0.1','--port',apiPort], 'backend')
serve(process.execPath, [vite,'--host','127.0.0.1','--clearScreen','false'], 'frontend')


