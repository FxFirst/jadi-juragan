// Penghubung game ke Firebase (Auth anonim + Firestore).
// Bentuknya sama dengan penyimpanan bawaan Claude, jadi kode game tidak perlu diubah.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInAnonymously, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, collection, getDoc, getDocs, setDoc, updateDoc, deleteDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

async function start() {
  const cfg = window.FIREBASE_CONFIG;
  if (!cfg || !cfg.apiKey || String(cfg.apiKey).startsWith("ISI_")) {
    console.warn("firebase-config.js belum diisi. Mode online dimatikan.");
    window.__jnResolve(null);
    return;
  }
  const app = initializeApp(cfg);
  const auth = getAuth(app);
  const fs = getFirestore(app);

  const user = await new Promise((resolve, reject) => {
    const off = onAuthStateChanged(auth, (u) => { if (u) { off(); resolve(u); } });
    signInAnonymously(auth).catch(reject);
  });

  const wrap = (s) => ({ exists: s.exists(), id: s.id, data: () => s.data() });
  const db = {
    doc: (path) => {
      const ref = doc(fs, path);
      return {
        get: async () => wrap(await getDoc(ref)),
        set: (data) => setDoc(ref, data),
        update: (data) => updateDoc(ref, data),
        delete: () => deleteDoc(ref),
        onSnapshot: (fn, err) => onSnapshot(ref, (s) => fn(wrap(s)), err),
      };
    },
    collection: (path) => {
      const ref = collection(fs, path);
      return {
        get: async () => ({ docs: (await getDocs(ref)).docs.map(wrap) }),
        onSnapshot: (fn, err) => onSnapshot(ref, (q) => fn({ docs: q.docs.map(wrap) }), err),
      };
    },
  };
  const usr = { id: async () => user.uid };
  window.__jnResolve({ use: async (name) => (name === "db" ? db : name === "user" ? usr : null) });
}

start().catch((e) => {
  console.error("Gagal tersambung ke Firebase:", e);
  window.__jnResolve(null);
});
