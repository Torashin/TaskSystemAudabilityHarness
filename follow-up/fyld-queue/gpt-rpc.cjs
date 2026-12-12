'use strict';
const { spawn } = require('node:child_process');
const { createInterface } = require('node:readline');

// Each benchmark role owns a local stdio connection. Closing it also ends that role's app server.
class Client {
  constructor(args, options, notify = () => {}) {
    this.pending = new Map();
    this.id = 0;
    this.proc = spawn('codex', [...args, 'app-server', '--listen', 'stdio://'], {
      ...options, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'],
    });
    this.diagnostic = '';
    this.proc.stderr.setEncoding('utf8').on('data', chunk => { this.diagnostic = (this.diagnostic + chunk).slice(-1500); });
    this.done = new Promise(resolve => {
      const finish = message => {
        this.closed = true;
        for (const call of this.pending.values()) call.reject(new Error(message));
        this.pending.clear();
        resolve();
      };
      this.proc.once('error', error => finish(error.message));
      this.proc.once('exit', (code, signal) => finish('Codex app server exited ' + (signal || code)));
    });
    this.proc.stdin.on('error', () => {}); // A closed pipe also delivers the process exit above.
    createInterface({ input: this.proc.stdout }).on('line', line => {
      const msg = JSON.parse(line);
      if (msg.method && msg.id != null) {
        this.write({ id: msg.id, error: { code: -32601, message: 'No interactive approvals in this benchmark' } });
      } else if (msg.method) notify(msg.method, msg.params || {});
      else {
        const call = this.pending.get(msg.id);
        if (!call) return;
        this.pending.delete(msg.id);
        if (msg.error) call.reject(new Error(msg.error.message));
        else call.resolve(msg.result);
      }
    });
  }
  write(value) { this.proc.stdin.write(JSON.stringify(value) + '\n'); }
  async call(method, params) {
    if (this.closed) throw new Error('App server closed before ' + method);
    const id = ++this.id;
    let timer;
    try {
      return await new Promise((resolve, reject) => {
        timer = setTimeout(() => reject(new Error('No response to ' + method)), 30000);
        this.pending.set(id, { resolve, reject });
        this.write({ id, method, params });
      });
    } finally { clearTimeout(timer); this.pending.delete(id); }
  }
  async initialize() {
    await this.call('initialize', { clientInfo: { name: 'fyld_benchmark', version: '1' }, capabilities: { experimentalApi: true } });
    this.write({ method: 'initialized' });
  }
  async close() {
    this.proc.stdin.end();
    const timer = setTimeout(() => this.proc.kill(), 3000);
    try { await this.done; } finally { clearTimeout(timer); }
  }
}

module.exports = { Client };
