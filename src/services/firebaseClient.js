import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  signInAnonymously,
  EmailAuthProvider,
  linkWithCredential,
  signOut
} from 'firebase/auth';
import {
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  collection,
  doc,
  setDoc,
  addDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';

// Public Firebase Web App config (safe to bundle in client apps; security is enforced by firestore.rules)
export const FIREBASE_CONFIG = {
  projectId: 'check-oil-920d6',
  appId: '1:899264441159:web:634c7ffe544901203ffa62',
  storageBucket: 'check-oil-920d6.firebasestorage.app',
  apiKey: 'AIzaSyBKgt6TkYZJqKKzzQPEfkIoPaztVyjbpio',
  authDomain: 'check-oil-920d6.firebaseapp.com',
  messagingSenderId: '899264441159'
};

export const FIREBASE_HOSTING_URL = 'https://majjhima-enciclopedia.web.app';
export const FIREBASE_MANIFEST_URL = `${FIREBASE_HOSTING_URL}/content-bundle/content-manifest.json`;

let appInstance = null;
let authInstance = null;
let dbInstance = null;

function ensureFirebase() {
  if (!appInstance) {
    appInstance = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
  }
  if (!authInstance) {
    authInstance = getAuth(appInstance);
  }
  if (!dbInstance) {
    try {
      dbInstance = initializeFirestore(appInstance, {
        localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
      });
    } catch (_) {
      dbInstance = getFirestore(appInstance);
    }
  }
  return { app: appInstance, auth: authInstance, db: dbInstance };
}

export function subscribeAuth(cb) {
  const { auth } = ensureFirebase();
  return onAuthStateChanged(auth, (user) => cb(user || null));
}

export async function signInEmail(email, password) {
  const { auth } = ensureFirebase();
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  await touchProfile(cred.user);
  return cred.user;
}

export async function registerEmail(email, password, displayName = '') {
  const { auth } = ensureFirebase();
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const cleanName = String(displayName || '').trim().slice(0, 120);
  if (cleanName) {
    await updateProfile(cred.user, { displayName: cleanName });
  }
  await touchProfile(cred.user, cleanName);
  return cred.user;
}

export async function signInGuest(customName = 'Estudiante') {
  const { auth } = ensureFirebase();
  const cleanName = String(customName || 'Estudiante').trim().slice(0, 120) || 'Estudiante';
  let user = auth.currentUser;
  if (!user) {
    const cred = await signInAnonymously(auth);
    user = cred.user;
  }
  try {
    await updateProfile(user, { displayName: cleanName });
  } catch (_) {}
  await touchProfile(user, cleanName);
  return user;
}

export async function updateUserDisplayName(newName) {
  const { auth } = ensureFirebase();
  const cleanName = String(newName || '').trim().slice(0, 120);
  if (!cleanName) return null;
  let user = auth.currentUser;
  if (!user) {
    const cred = await signInAnonymously(auth);
    user = cred.user;
  }
  try {
    await updateProfile(user, { displayName: cleanName });
  } catch (_) {}
  await touchProfile(user, cleanName);
  return user;
}

// Upgrade an existing passwordless (anonymous) account to email+password WITHOUT losing highlights/notes/bookmarks!
export async function upgradeAccountWithEmail(email, password, displayName = '') {
  const { auth } = ensureFirebase();
  const user = auth.currentUser;
  const cleanName = String(displayName || user?.displayName || '').trim().slice(0, 120);
  if (user && user.isAnonymous) {
    const cred = EmailAuthProvider.credential(email.trim(), password);
    const res = await linkWithCredential(user, cred);
    if (cleanName) {
      try { await updateProfile(res.user, { displayName: cleanName }); } catch (_) {}
    }
    await touchProfile(res.user, cleanName);
    return res.user;
  }
  return registerEmail(email, password, cleanName);
}

export async function resetPassword(email) {
  const { auth } = ensureFirebase();
  await sendPasswordResetEmail(auth, email.trim());
}

export async function logoutUser() {
  const { auth } = ensureFirebase();
  await signOut(auth);
}

export async function touchProfile(user, fallbackName = '') {
  if (!user?.uid) return;
  const { db } = ensureFirebase();
  const ref = doc(db, 'users', user.uid);
  const payload = {
    displayName: String(user.displayName || fallbackName || 'Estudiante').slice(0, 120),
    email: user.email ? String(user.email).slice(0, 200) : null,
    updatedAt: serverTimestamp()
  };
  await setDoc(ref, payload, { merge: true });
}

export async function saveLastReadingPosition(user, { lastSuttaNum, lastChapterNum }) {
  if (!user?.uid) return;
  const { db } = ensureFirebase();
  const ref = doc(db, 'users', user.uid);
  const payload = { updatedAt: serverTimestamp() };
  if (Number.isInteger(lastSuttaNum) && lastSuttaNum >= 1 && lastSuttaNum <= 152) {
    payload.lastSuttaNum = lastSuttaNum;
  }
  if (Number.isInteger(lastChapterNum) && lastChapterNum >= 1 && lastChapterNum <= 19) {
    payload.lastChapterNum = lastChapterNum;
  }
  await setDoc(ref, payload, { merge: true });
}

export function subscribeFavorites(uid, onData, onErr) {
  const { db } = ensureFirebase();
  const q = query(collection(db, 'users', uid, 'favorites'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: d.data().createdAt?.toMillis?.() || Date.now()
      }));
      onData(items);
    },
    (err) => onErr?.(err)
  );
}

export async function saveFavoriteCloud(uid, favId, favData) {
  const { db } = ensureFirebase();
  const ref = doc(db, 'users', uid, 'favorites', favId);
  await setDoc(ref, {
    kind: favData.kind,
    mn: Number.isInteger(favData.mn) ? favData.mn : null,
    label: favData.label ? String(favData.label).slice(0, 40) : null,
    chapterNum: Number.isInteger(favData.chapterNum) ? favData.chapterNum : null,
    title: String(favData.title || 'Marcador').slice(0, 220),
    excerpt: favData.excerpt ? String(favData.excerpt).slice(0, 600) : null,
    createdAt: serverTimestamp()
  });
}

export async function deleteFavoriteCloud(uid, favId) {
  const { db } = ensureFirebase();
  await deleteDoc(doc(db, 'users', uid, 'favorites', favId));
}

export function subscribeNotesCloud(uid, onData, onErr) {
  const { db } = ensureFirebase();
  const q = query(collection(db, 'users', uid, 'notes'), orderBy('updatedAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: d.data().createdAt?.toMillis?.() || Date.now(),
        updatedAtMs: d.data().updatedAt?.toMillis?.() || Date.now()
      }));
      onData(items);
    },
    (err) => onErr?.(err)
  );
}

export async function addNoteCloud(uid, { mn, label = null, suttaTitle, text }) {
  const { db } = ensureFirebase();
  await addDoc(collection(db, 'users', uid, 'notes'), {
    mn: Number(mn),
    label: label ? String(label).slice(0, 40) : null,
    suttaTitle: String(suttaTitle || `MN ${mn}`).slice(0, 200),
    text: String(text || '').trim().slice(0, 8000),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}

export async function updateNoteCloud(uid, noteId, { mn, label = null, suttaTitle, text, createdAt }) {
  const { db } = ensureFirebase();
  const ref = doc(db, 'users', uid, 'notes', noteId);
  const payload = {
    mn: Number(mn),
    label: label ? String(label).slice(0, 40) : null,
    suttaTitle: String(suttaTitle || `MN ${mn}`).slice(0, 200),
    text: String(text || '').trim().slice(0, 8000),
    updatedAt: serverTimestamp()
  };
  if (createdAt) payload.createdAt = createdAt;
  await setDoc(ref, payload, { merge: true });
}

export async function deleteNoteCloud(uid, noteId) {
  const { db } = ensureFirebase();
  await deleteDoc(doc(db, 'users', uid, 'notes', noteId));
}

export function subscribeHighlightsCloud(uid, onData, onErr) {
  const { db } = ensureFirebase();
  const q = query(collection(db, 'users', uid, 'highlights'), orderBy('updatedAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAtMs: d.data().createdAt?.toMillis?.() || Date.now(),
        updatedAtMs: d.data().updatedAt?.toMillis?.() || Date.now()
      }));
      onData(items);
    },
    (err) => onErr?.(err)
  );
}

export async function addHighlightCloud(uid, { mn, label, lang = 'es', suttaTitle, quote, color = 'gold', note = null }) {
  const { db } = ensureFirebase();
  const ref = await addDoc(collection(db, 'users', uid, 'highlights'), {
    mn: Number(mn),
    label: String(label || '1').slice(0, 40),
    lang: lang === 'en' ? 'en' : 'es',
    suttaTitle: String(suttaTitle || `MN ${mn}`).slice(0, 220),
    quote: String(quote || '').trim().slice(0, 2000),
    color: ['gold', 'sage', 'rose', 'sky'].includes(color) ? color : 'gold',
    note: note && String(note).trim() ? String(note).trim().slice(0, 4000) : null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  return ref.id;
}

export async function updateHighlightCloud(uid, hlId, { mn, label, lang = 'es', suttaTitle, quote, color = 'gold', note = null, createdAt }) {
  const { db } = ensureFirebase();
  const ref = doc(db, 'users', uid, 'highlights', hlId);
  const payload = {
    mn: Number(mn),
    label: String(label || '1').slice(0, 40),
    lang: lang === 'en' ? 'en' : 'es',
    suttaTitle: String(suttaTitle || `MN ${mn}`).slice(0, 220),
    quote: String(quote || '').trim().slice(0, 2000),
    color: ['gold', 'sage', 'rose', 'sky'].includes(color) ? color : 'gold',
    note: note && String(note).trim() ? String(note).trim().slice(0, 4000) : null,
    updatedAt: serverTimestamp()
  };
  if (createdAt) payload.createdAt = createdAt;
  await setDoc(ref, payload, { merge: true });
}

export async function deleteHighlightCloud(uid, hlId) {
  const { db } = ensureFirebase();
  await deleteDoc(doc(db, 'users', uid, 'highlights', hlId));
}

export async function submitFeedbackCloud(user, { mn = 0, label = null, category = 'sugerencia', message, appVersion = '2.4.0-beta.1' }) {
  const { auth, db } = ensureFirebase();
  let activeUser = user || auth.currentUser;
  if (!activeUser) {
    const cred = await signInAnonymously(auth);
    activeUser = cred.user;
  }
  await addDoc(collection(db, 'feedback'), {
    uid: activeUser.uid,
    mn: Number.isInteger(Number(mn)) ? Number(mn) : 0,
    label: label ? String(label).slice(0, 40) : null,
    category,
    message: String(message || '').trim().slice(0, 4000),
    appVersion: String(appVersion || '2.4.0-beta.1').slice(0, 40),
    email: activeUser.email ? String(activeUser.email).slice(0, 200) : null,
    createdAt: serverTimestamp()
  });
}

export function friendlyFirebaseError(err) {
  const code = err?.code || '';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) {
    return 'Email o contraseña incorrectos.';
  }
  if (code.includes('email-already-in-use')) {
    return 'Ese correo ya tiene una cuenta registrada. Probá iniciar sesión.';
  }
  if (code.includes('weak-password')) {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }
  if (code.includes('invalid-email')) {
    return 'Ingresá un correo electrónico válido.';
  }
  if (code.includes('network-request-failed')) {
    return 'Sin conexión a internet en este momento.';
  }
  return err?.message || 'Error de conexión con Firebase.';
}
