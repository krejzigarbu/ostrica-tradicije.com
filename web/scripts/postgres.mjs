import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
const action = process.argv[2]
if (!['start','stop','status'].includes(action)) throw Error('Očekivano start, stop ili status')
const root = join(process.env.LOCALAPPDATA, 'OstricaTradicije')
function run(cmd, stdio = 'inherit') {
  const proc = spawnSync(join(root, 'pgsql', 'bin', 'pg_ctl.exe'), [
    '-D', join(root, 'pgdata'), '-l', join(root,'postgres.log'), '-w', cmd
  ], { stdio, windowsHide: true })
  if (proc.error) throw proc.error
  return proc.status
}
if (action === 'start' && run('status','ignore') === 0) console.log('PostgreSQL već radi.')
else process.exitCode = run(action) ?? 1
