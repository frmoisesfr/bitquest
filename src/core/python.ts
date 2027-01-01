import worker from './runner.txt?raw'
export type Result = {
  output: string
  error: string
  steps: [number, Record<string, string>, number][]
  count: number
}
let assets: Promise<Record<string, ArrayBuffer>> | undefined
async function runtime() {
  const files = [
    'pyodide.js',
    'pyodide.asm.js',
    'pyodide.asm.wasm',
    'python_stdlib.zip',
    'pyodide-lock.json',
  ]
  return Object.fromEntries(
    await Promise.all(
      files.map(async (name) => {
        const r = await fetch('./python-0277/' + name)
        if (!r.ok) throw Error('Python · ' + r.status)
        return [name, await r.arrayBuffer()]
      }),
    ),
  )
}
// Opaque origin and restrictive CSP inherited by a disposable blob worker.
// No page state, credentials or network access are passed into the interpreter.
export async function runPython(
  source: string,
  inputs: string[],
  debug = false,
  signal?: AbortSignal,
): Promise<Result[]> {
  const files = await (assets ??= runtime().catch((e) => {
    assets = undefined
    throw e
  }))
  signal?.throwIfAborted()
  return new Promise((resolve, reject) => {
    const el = document.createElement('iframe')
    el.hidden = true
    el.setAttribute('sandbox', 'allow-scripts')
    const channel = new MessageChannel()
    let timer = setTimeout(() => end('Python · 30s'), 30000)
    const cancel = () => end('Stop')
    function end(error?: string, results?: Result[]) {
      clearTimeout(timer)
      channel.port1.close()
      el.remove()
      signal?.removeEventListener('abort', cancel)
      if (results) resolve(results)
      else reject(Error(error))
    }
    signal?.addEventListener('abort', cancel, { once: true })
    channel.port1.onmessage = ({ data }) => {
      if (data?.ready) {
        clearTimeout(timer)
        timer = setTimeout(() => end('Python · 8s'), 8000)
        return
      }
      try {
        const items = JSON.parse(data.raw)
        if (
          !Array.isArray(items) ||
          items.length !== inputs.length ||
          items.some(
            (x) =>
              typeof x.output !== 'string' || typeof x.error !== 'string' || !Array.isArray(x.steps),
          )
        )
          throw Error()
        end(undefined, items)
      } catch {
        end(data?.failure || 'Python')
      }
    }
    el.onload = () =>
      el.contentWindow?.postMessage({ worker, args: { files, source, inputs, debug } }, '*', [
        channel.port2,
      ])
    el.srcdoc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src blob:; connect-src 'none'; base-uri 'none'"><script>
 onmessage=e=>{
 if(e.source!==parent||!e.ports.length)return;
 onmessage=null
 const port=e.ports[0],job=new Worker(URL.createObjectURL(new Blob([e.data.worker],{type:'text/javascript'})))
 job.onerror=ev=>port.postMessage({failure:ev.message||'Worker'})
 job.onmessage=ev=>port.postMessage(ev.data)
 job.postMessage(e.data.args)
 }
 </script>`
    document.body.append(el)
  })
}
