window.__jnBackend=new Promise(r=>window.__jnResolve=r);setTimeout(()=>window.__jnResolve(null),15000);
window.claude={use:n=>window.__jnBackend.then(b=>b?b.use(n):null)};
