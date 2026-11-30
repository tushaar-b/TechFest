import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { setTimeout } from 'node:timers/promises'

const [appId, apiUrl, archiveFlag, archivePath] = process.argv.slice(2)
if (!/^[a-z0-9]{4,20}$/.test(appId ?? '') || !/^https:\/\/[a-z0-9]+\.execute-api\.ap-southeast-2\.amazonaws\.com$/.test(apiUrl ?? '')
  || (archiveFlag !== undefined && (archiveFlag !== '--archive' || !archivePath))) {
  console.error('Usage: npm run deploy:site -- <amplify-app-id> <sydney-api-url> [--archive <verified-site.zip>]')
  process.exit(2)
}

function amplify(command, options = []) {
  return JSON.parse(execFileSync('aws', [
    'amplify', command, '--app-id', appId, '--branch-name', 'main',
    '--profile', 'haqcheck', '--region', 'ap-southeast-2', '--no-cli-pager', '--output', 'json', ...options,
  ], { encoding: 'utf8', timeout: 30000, stdio: ['ignore', 'pipe', 'inherit'] }))
}

const temporary = await mkdtemp(join(tmpdir(), 'haqcheck-publish-'))
try {
  let archive
  if (archiveFlag === '--archive') {
    archive = resolve(archivePath)
    execFileSync('unzip', ['-tq', archive], { stdio: 'ignore' })
  } else {
    execFileSync('npm', ['run', 'build'], {
      stdio: 'inherit',
      env: { ...process.env, VITE_DEMO_MODE: 'false', VITE_API_BASE_URL: apiUrl },
    })
    archive = join(temporary, 'site.zip')
    execFileSync('zip', ['-q', '-r', archive, '.'], { cwd: resolve('dist') })
  }
  const { jobId, zipUploadUrl } = amplify('create-deployment')
  let upload
  try {
    upload = await fetch(zipUploadUrl, { method: 'PUT', body: await readFile(archive), signal: AbortSignal.timeout(60000) })
  } catch {
    throw new Error('The Amplify ZIP upload failed before a response was received.')
  }
  if (!upload.ok) throw new Error(`Amplify ZIP upload returned HTTP ${upload.status}.`)
  amplify('start-deployment', ['--job-id', jobId])
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const status = amplify('get-job', ['--job-id', jobId]).job.summary.status
    if (status === 'SUCCEED') {
      console.log('Amplify reports the deployment succeeded.')
      break
    }
    if (status === 'FAILED' || status === 'CANCELLED') throw new Error(`Amplify deployment ${status}.`)
    if (attempt === 39) throw new Error('Amplify is still deploying. Check the job status before retrying.')
    await setTimeout(5000)
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  await rm(temporary, { recursive: true, force: true })
}
