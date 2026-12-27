import React, { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck, Users, RefreshCw, Highlighter, StickyNote, Bookmark,
  MessageSquare, Search, Laptop, Globe, Clock, BookOpen, AlertCircle,
  MailCheck, ExternalLink, Ban, CheckCircle2, Lock, Unlock
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  fetchAllBetaUsersAdmin,
  fetchUserStudyBundleAdmin,
  fetchAllFeedbackAdmin,
  fetchAllAccessControlsAdmin,
  setUserBlockedAdmin,
  fetchAppAccessMetaAdmin,
  saveAppAccessMetaAdmin,
  sendAdminEmailVerification
} from '../services/firebaseClient';
import { HIGHLIGHT_COLORS } from './BookAnnotations';

function formatRelativeTime(ms) {
  if (!ms) return '—';
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'hace segundos';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `hace ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `hace ${hrs} h`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `hace ${days} d`;
  return new Date(ms).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' });
}

function platformLabel(p) {
  if (!p) return 'Desktop';
  const s = String(p).toLowerCase();
  if (s.includes('darwin') || s.includes('mac')) return 'macOS';
  if (s.includes('win')) return 'Windows';
  if (s.includes('linux')) return 'Linux';
  return p;
}

export default function BetaAdminDashboard({ user, onOpenSutta }) {
  const [users, setUsers] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [accessMap, setAccessMap] = useState({});
  const [appAccessMeta, setAppAccessMeta] = useState(null);
  const [accessBusyUid, setAccessBusyUid] = useState('');
  const [selectedForBulk, setSelectedForBulk] = useState([]);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [blockReasonDraft, setBlockReasonDraft] = useState('');
  const [globalBusy, setGlobalBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [needsVerify, setNeedsVerify] = useState(false);
  const [verifySent, setVerifySent] = useState(false);

  const [sectionTab, setSectionTab] = useState('users'); // 'users' | 'feedback'
  const [searchQ, setSearchQ] = useState('');
  const [selectedUid, setSelectedUid] = useState(null);
  const [studyTab, setStudyTab] = useState('highlights'); // 'highlights' | 'notes' | 'favorites'
  const [studyBundle, setStudyBundle] = useState(null);
  const [studyLoading, setStudyLoading] = useState(false);

  const isAuthorizedAdmin = Boolean(
    user && !user.isAnonymous && String(user.email || '').toLowerCase() === ADMIN_EMAIL
  );

  const loadOverview = async () => {
    if (!isAuthorizedAdmin) return;
    setLoading(true);
    setError('');
    setNeedsVerify(false);
    try {
      const [uList, fbList, accMap, metaDoc] = await Promise.all([
        fetchAllBetaUsersAdmin(),
        fetchAllFeedbackAdmin(),
        fetchAllAccessControlsAdmin().catch(() => ({})),
        fetchAppAccessMetaAdmin().catch(() => null)
      ]);
      setUsers(uList);
      setFeedbackList(fbList);
      setAccessMap(accMap);
      setAppAccessMeta(metaDoc);
      if (uList.length > 0 && !selectedUid) {
        setSelectedUid(uList[0].uid);
      }
    } catch (err) {
      const msg = String(err?.message || err || '');
      if (msg.toLowerCase().includes('permission') && !user?.emailVerified) {
        setNeedsVerify(true);
        setError('Tu correo administrador aún no figura verificado en Firebase Auth. Verificalo una sola vez para activar las reglas de seguridad.');
      } else {
        setError(`No se pudo cargar el panel de seguimiento: ${msg}`);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, [isAuthorizedAdmin, user?.uid, user?.emailVerified]);

  useEffect(() => {
    if (!selectedUid || !isAuthorizedAdmin) {
      setStudyBundle(null);
      return;
    }
    let cancelled = false;
    setStudyLoading(true);
    fetchUserStudyBundleAdmin(selectedUid)
      .then((bundle) => {
        if (!cancelled) setStudyBundle(bundle);
      })
      .catch((err) => {
        if (!cancelled) setStudyBundle({ error: err.message, highlights: [], notes: [], favorites: [] });
      })
      .finally(() => {
        if (!cancelled) setStudyLoading(false);
      });
    return () => { cancelled = true; };
  }, [selectedUid, isAuthorizedAdmin]);

  const filteredUsers = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      String(u.displayName || '').toLowerCase().includes(q) ||
      String(u.email || '').toLowerCase().includes(q) ||
      String(u.appVersion || '').toLowerCase().includes(q) ||
      String(u.platform || '').toLowerCase().includes(q) ||
      String(u.locale || '').toLowerCase().includes(q)
    );
  }, [users, searchQ]);

  const selectedUser = users.find((u) => u.uid === selectedUid) || null;
  const activeLast7d = users.filter((u) => u.updatedAtMs && Date.now() - u.updatedAtMs <= 7 * 86400 * 1000).length;
  const macCount = users.filter((u) => String(u.platform || '').toLowerCase().includes('darwin') || String(u.platform || '').toLowerCase().includes('mac')).length;
  const winCount = users.filter((u) => String(u.platform || '').toLowerCase().includes('win')).length;

  if (!isAuthorizedAdmin) return null;

  const handleSendVerification = async () => {
    try {
      await sendAdminEmailVerification();
      setVerifySent(true);
    } catch (e) {
      setError(`Error enviando correo de verificación: ${e.message}`);
    }
  };

  const handleToggleUserBlock = async (targetUser) => {
    if (!targetUser?.uid || targetUser.uid === user?.uid) return;
    const currentlyBlocked = Boolean(accessMap[targetUser.uid]?.blocked);
    const nextBlocked = !currentlyBlocked;
    const reason = nextBlocked ? (blockReasonDraft.trim() || 'Acceso revocado por el administrador de la Beta.') : '';
    setAccessBusyUid(targetUser.uid);
    setError('');
    try {
      await setUserBlockedAdmin(targetUser.uid, nextBlocked, reason);
      setAccessMap((prev) => ({
        ...prev,
        [targetUser.uid]: { blocked: nextBlocked, reason, blockedBy: ADMIN_EMAIL, updatedAtMs: Date.now() }
      }));
      if (nextBlocked) setBlockReasonDraft('');
    } catch (e) {
      setError(`No se pudo actualizar el acceso del usuario: ${e.message}`);
    } finally {
      setAccessBusyUid('');
    }
  };

  const toggleBulkSelect = (uid) => {
    if (uid === user?.uid) return;
    setSelectedForBulk((prev) => (prev.includes(uid) ? prev.filter((x) => x !== uid) : [...prev, uid]));
  };

  const handleBulkBlock = async (nextBlocked) => {
    const targets = selectedForBulk.filter((uid) => uid !== user?.uid);
    if (!targets.length) return;
    setBulkBusy(true);
    setError('');
    const reason = nextBlocked ? (blockReasonDraft.trim() || 'Acceso revocado por el administrador de la Beta.') : '';
    try {
      for (const uid of targets) {
        await setUserBlockedAdmin(uid, nextBlocked, reason);
      }
      setAccessMap((prev) => {
        const next = { ...prev };
        targets.forEach((uid) => {
          next[uid] = { blocked: nextBlocked, reason, blockedBy: ADMIN_EMAIL, updatedAtMs: Date.now() };
        });
        return next;
      });
      setSelectedForBulk([]);
      if (nextBlocked) setBlockReasonDraft('');
    } catch (e) {
      setError(`No se pudo actualizar el lote de usuarios: ${e.message}`);
    } finally {
      setBulkBusy(false);
    }
  };

  const handleUpdateGlobalAccess = async (patch) => {
    if (!appAccessMeta?.corpusKeyHex) {
      setError('meta/app_access todavía no tiene clave AES-256 cargada.');
      return;
    }
    setGlobalBusy(true);
    setError('');
    try {
      const next = {
        betaPaused: patch.betaPaused !== undefined ? patch.betaPaused : Boolean(appAccessMeta.betaPaused),
        pauseMessage: patch.pauseMessage !== undefined ? patch.pauseMessage : (appAccessMeta.pauseMessage || ''),
        offlineGraceDays: patch.offlineGraceDays !== undefined ? patch.offlineGraceDays : (appAccessMeta.offlineGraceDays ?? 14),
        corpusKeyHex: appAccessMeta.corpusKeyHex
      };
      await saveAppAccessMetaAdmin(next);
      setAppAccessMeta((prev) => ({ ...(prev || {}), ...next }));
    } catch (e) {
      setError(`Error actualizando control global: ${e.message}`);
    } finally {
      setGlobalBusy(false);
    }
  };

  const blockedCount = Object.values(accessMap).filter((x) => x?.blocked).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Header Banner */}
      <div className="card" style={{ borderLeft: '4px solid var(--gold)', background: 'linear-gradient(135deg, var(--bg-elev) 0%, var(--bg-amber) 100%)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--gold)' }}>
              <ShieldCheck size={14} /> Panel Privado de Seguimiento Beta · Solo Administrador ({ADMIN_EMAIL})
            </div>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 19, margin: '4px 0 2px' }}>
              Instalaciones, Testers y Notas de Estudio
            </h3>
            <div style={{ fontSize: 12.2, color: 'var(--ink-muted)' }}>
              Visible únicamente en tu cuenta verificada. Otros usuarios no tienen acceso ni en interfaz ni en Firestore Rules.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 7 }}>
            <button
              className={`chip ${sectionTab === 'users' ? 'active' : ''}`}
              onClick={() => setSectionTab('users')}
            >
              <Users size={12} /> Usuarios ({users.length})
            </button>
            <button
              className={`chip ${sectionTab === 'feedback' ? 'active' : ''}`}
              onClick={() => setSectionTab('feedback')}
            >
              <MessageSquare size={12} /> Feedback ({feedbackList.length})
            </button>
            <button className="btn btn-primary" onClick={loadOverview} disabled={loading} style={{ padding: '5px 11px', fontSize: 12 }}>
              <RefreshCw size={13} className={loading ? 'spin' : ''} /> Actualizar
            </button>
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
        <div className="card" style={{ padding: '12px 14px' }}>
          <div style={{ fontSize: 11, color: 'var(--ink-subtle)', fontWeight: 700, textTransform: 'uppercase' }}>Apps / Usuarios Beta</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 26, fontWeight: 700, color: 'var(--accent)', marginTop: 2 }}>{users.length}</div>
        </div>
        <div className="card" style={{ padding: '12px 14px' }}>
          <div style={{ fontSize: 11, color: 'var(--ink-subtle)', fontWeight: 700, textTransform: 'uppercase' }}>Activos últimos 7 días</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 26, fontWeight: 700, color: 'var(--gold)', marginTop: 2 }}>{activeLast7d}</div>
        </div>
        <div className="card" style={{ padding: '12px 14px' }}>
          <div style={{ fontSize: 11, color: 'var(--ink-subtle)', fontWeight: 700, textTransform: 'uppercase' }}>macOS / Windows</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 700, color: 'var(--ink)', marginTop: 4 }}>{macCount} Mac · {winCount} Win</div>
        </div>
        <div className="card" style={{ padding: '12px 14px' }}>
          <div style={{ fontSize: 11, color: 'var(--ink-subtle)', fontWeight: 700, textTransform: 'uppercase' }}>Bloqueados / Feedback</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 700, color: blockedCount > 0 ? '#a6342a' : 'var(--ink)', marginTop: 4 }}>{blockedCount} bloq. · {feedbackList.length} fb</div>
        </div>
      </div>

      {/* Global Kill Switch & AES-256 Vault Status */}
      {appAccessMeta && (
        <div className="card" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, borderLeft: `4px solid ${appAccessMeta.betaPaused ? '#a6342a' : 'var(--accent)'}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="badge-mn" style={appAccessMeta.betaPaused ? { background: 'rgba(166,52,42,0.14)', color: '#a6342a' } : undefined}>
              {appAccessMeta.betaPaused ? <Lock size={11} style={{ verticalAlign: -1, marginRight: 4 }} /> : <Unlock size={11} style={{ verticalAlign: -1, marginRight: 4 }} />}
              {appAccessMeta.betaPaused ? 'BETA PAUSADA GLOBALMENTE' : 'Bóveda AES-256 Activa · Acceso Abierto'}
            </span>
            <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>Gracia offline:</span>
            {[3, 7, 14, 30].map((d) => (
              <button
                key={d}
                type="button"
                className={`chip ${(appAccessMeta.offlineGraceDays ?? 14) === d ? 'active' : ''}`}
                style={{ fontSize: 11, padding: '2px 7px' }}
                disabled={globalBusy}
                onClick={() => handleUpdateGlobalAccess({ offlineGraceDays: d })}
              >
                {d} d
              </button>
            ))}
          </div>
          <button
            type="button"
            className={`btn ${appAccessMeta.betaPaused ? 'btn-primary' : ''}`}
            style={!appAccessMeta.betaPaused ? { borderColor: '#a6342a', color: '#a6342a', fontSize: 11.8, padding: '5px 11px' } : { fontSize: 11.8, padding: '5px 11px' }}
            disabled={globalBusy}
            onClick={() => handleUpdateGlobalAccess({ betaPaused: !appAccessMeta.betaPaused })}
          >
            {appAccessMeta.betaPaused ? <><CheckCircle2 size={13} /> Reactivar a todos</> : <><Ban size={13} /> Bloquear a todos (Pausar Beta)</>}
          </button>
        </div>
      )}

      {needsVerify && (
        <div className="card" style={{ border: '1.5px solid var(--gold)', background: 'var(--bg-amber)', padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 13.8, color: 'var(--gold)', marginBottom: 6 }}>
            <MailCheck size={16} /> Paso único requerido: verificar tu correo administrador ({ADMIN_EMAIL})
          </div>
          <p style={{ margin: '0 0 10px', fontSize: 12.6, color: 'var(--ink)', lineHeight: 1.5 }}>
            Por seguridad, Firestore exige que <strong>{ADMIN_EMAIL}</strong> esté verificado antes de mostrarte la lista de usuarios Beta y sus notas.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: 12 }} onClick={handleSendVerification} disabled={verifySent}>
              <MailCheck size={13} /> {verifySent ? '1. Correo enviado — hacé clic en el enlace de tu Gmail' : '1. Enviar correo de verificación a mi Gmail'}
            </button>
            <button className="btn" style={{ padding: '6px 12px', fontSize: 12 }} onClick={loadOverview} disabled={loading}>
              <RefreshCw size={13} className={loading ? 'spin' : ''} /> 2. Ya verifiqué mi correo — Recargar panel
            </button>
          </div>
        </div>
      )}

      {error && !needsVerify && (
        <div className="update-banner" style={{ background: 'rgba(180,50,40,0.09)', color: '#a6342a', borderColor: 'rgba(180,50,40,0.3)', flexWrap: 'wrap', gap: 10 }}>
          <AlertCircle size={15} />
          <span style={{ flex: 1 }}>{error}</span>
        </div>
      )}

      {/* TAB 1: USERS & THEIR HIGHLIGHTS/NOTES */}
      {sectionTab === 'users' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 340px) 1fr', gap: 14, alignItems: 'start' }}>
          {/* Left: Beta Users List */}
          <div className="card" style={{ padding: 12 }}>
            <div className="global-search-box" style={{ width: '100%', marginBottom: 8, padding: '6px 10px' }}>
              <Search size={13} color="var(--ink-subtle)" />
              <input
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Buscar usuario, versión, OS…"
                style={{ fontSize: 12.5 }}
              />
            </div>

            {selectedForBulk.length > 0 && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 8, padding: '6px 8px', borderRadius: 8, background: 'var(--bg-amber)', border: '1px solid var(--gold)' }}>
                <span style={{ fontSize: 11.2, fontWeight: 700 }}>{selectedForBulk.length} selec.:</span>
                <button
                  type="button"
                  className="btn"
                  style={{ borderColor: '#a6342a', color: '#a6342a', padding: '2px 8px', fontSize: 11 }}
                  disabled={bulkBusy}
                  onClick={() => handleBulkBlock(true)}
                >
                  <Ban size={11} /> Bloquear
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ padding: '2px 8px', fontSize: 11 }}
                  disabled={bulkBusy}
                  onClick={() => handleBulkBlock(false)}
                >
                  <CheckCircle2 size={11} /> Reactivar
                </button>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 540, overflowY: 'auto' }}>
              {filteredUsers.map((u) => {
                const active = u.uid === selectedUid;
                const isSelf = u.uid === user?.uid;
                const isBlocked = Boolean(accessMap[u.uid]?.blocked);
                const isChecked = selectedForBulk.includes(u.uid);
                return (
                  <div
                    key={u.uid}
                    onClick={() => setSelectedUid(u.uid)}
                    style={{
                      textAlign: 'left',
                      padding: '9px 11px',
                      borderRadius: 9,
                      border: `1px solid ${isBlocked ? 'rgba(166,52,42,0.55)' : active ? 'var(--accent)' : 'var(--border)'}`,
                      background: active ? 'var(--bg-amber)' : 'var(--bg-soft)',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                        {!isSelf && (
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onClick={(e) => e.stopPropagation()}
                            onChange={() => toggleBulkSelect(u.uid)}
                            title="Seleccionar para bloqueo/reactivación en lote"
                          />
                        )}
                        <strong style={{ fontSize: 13.2, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {u.displayName || 'Sin nombre'}
                        </strong>
                      </div>
                      <div style={{ display: 'flex', gap: 4, alignItems: 'center', flexShrink: 0 }}>
                        {isSelf ? (
                          <span className="badge-gold" style={{ fontSize: 9.5 }}>ADMIN</span>
                        ) : isBlocked ? (
                          <span style={{ fontSize: 9.5, fontWeight: 800, padding: '1px 6px', borderRadius: 99, background: '#a6342a', color: '#fff' }}>BLOQ</span>
                        ) : null}
                        <span className="badge-mn" style={{ fontSize: 10 }}>{u.appVersion || 'beta'}</span>
                      </div>
                    </div>
                    {u.email && (
                      <div style={{ fontSize: 11, color: 'var(--accent)', marginTop: 1 }}>{u.email}</div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginTop: 4 }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, fontSize: 10.8, color: 'var(--ink-muted)' }}>
                        <span><Laptop size={10} style={{ verticalAlign: -1 }} /> {platformLabel(u.platform)}</span>
                        {u.locale && <span><Globe size={10} style={{ verticalAlign: -1 }} /> {String(u.locale).toUpperCase()}</span>}
                        {u.lastSuttaNum && <span><BookOpen size={10} style={{ verticalAlign: -1 }} /> MN {u.lastSuttaNum}</span>}
                        <span><Clock size={10} style={{ verticalAlign: -1 }} /> {formatRelativeTime(u.updatedAtMs)}</span>
                      </div>
                      {!isSelf && (
                        <button
                          type="button"
                          className="btn"
                          style={{
                            padding: '2px 7px',
                            fontSize: 10.5,
                            flexShrink: 0,
                            borderColor: isBlocked ? 'var(--accent)' : 'rgba(166,52,42,0.45)',
                            color: isBlocked ? 'var(--accent)' : '#a6342a'
                          }}
                          disabled={accessBusyUid === u.uid}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleUserBlock(u);
                          }}
                        >
                          {isBlocked ? 'Reactivar' : 'Bloquear'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              {!loading && filteredUsers.length === 0 && (
                <div style={{ textAlign: 'center', padding: 18, fontSize: 12.5, color: 'var(--ink-muted)' }}>
                  No hay usuarios coincidentes todavía.
                </div>
              )}
            </div>
          </div>

          {/* Right: Selected User's Highlights, Notes & Bookmarks */}
          <div className="card" style={{ padding: 16 }}>
            {!selectedUser ? (
              <div style={{ textAlign: 'center', padding: 30, color: 'var(--ink-muted)', fontSize: 13 }}>
                Seleccioná un usuario de la izquierda para ver sus subrayados, notas y marcadores.
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, paddingBottom: 12, borderBottom: '1px solid var(--border)', marginBottom: 12 }}>
                  <div>
                    <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: 18, margin: '0 0 3px' }}>
                      {selectedUser.displayName || 'Estudiante'}
                    </h4>
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)', display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                      <span>UID: <code>{selectedUser.uid.slice(0, 10)}…</code></span>
                      {selectedUser.email && <span>Email: <strong>{selectedUser.email}</strong></span>}
                      <span>{platformLabel(selectedUser.platform)} · v{selectedUser.appVersion || '?'}</span>
                      <span>Última vez: {formatRelativeTime(selectedUser.updatedAtMs)}</span>
                    </div>
                    {selectedUser.uid === user?.uid ? (
                      <div style={{ marginTop: 8, fontSize: 11.5, color: 'var(--accent)' }}>
                        <ShieldCheck size={12} style={{ verticalAlign: -2, marginRight: 4 }} />
                        Cuenta administradora protegida (no bloqueable). Seleccioná cualquier otro tester de la lista para bloquearlo individualmente, o usá las casillas ☑ para bloquear varios a la vez.
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap', marginTop: 8 }}>
                        {!accessMap[selectedUser.uid]?.blocked && (
                          <input
                            type="text"
                            value={blockReasonDraft}
                            onChange={(e) => setBlockReasonDraft(e.target.value)}
                            placeholder="Motivo opcional del bloqueo…"
                            style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--ink)', fontSize: 11.5, width: 200 }}
                          />
                        )}
                        <button
                          type="button"
                          className={`btn ${accessMap[selectedUser.uid]?.blocked ? 'btn-primary' : ''}`}
                          style={!accessMap[selectedUser.uid]?.blocked ? { borderColor: '#a6342a', color: '#a6342a', padding: '4px 10px', fontSize: 11.5 } : { padding: '4px 10px', fontSize: 11.5 }}
                          disabled={accessBusyUid === selectedUser.uid}
                          onClick={() => handleToggleUserBlock(selectedUser)}
                        >
                          {accessMap[selectedUser.uid]?.blocked
                            ? <><CheckCircle2 size={12} /> Reactivar acceso</>
                            : <><Ban size={12} /> Bloquear usuario</>}
                        </button>
                        {accessMap[selectedUser.uid]?.blocked && accessMap[selectedUser.uid]?.reason && (
                          <span style={{ fontSize: 11.2, color: '#a6342a' }}>Motivo: {accessMap[selectedUser.uid].reason}</span>
                        )}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className={`chip ${studyTab === 'highlights' ? 'active' : ''}`} onClick={() => setStudyTab('highlights')}>
                      <Highlighter size={11} /> Subrayados ({studyBundle?.highlights?.length || 0})
                    </button>
                    <button className={`chip ${studyTab === 'notes' ? 'active' : ''}`} onClick={() => setStudyTab('notes')}>
                      <StickyNote size={11} /> Notas ({studyBundle?.notes?.length || 0})
                    </button>
                    <button className={`chip ${studyTab === 'favorites' ? 'active' : ''}`} onClick={() => setStudyTab('favorites')}>
                      <Bookmark size={11} /> Marcadores ({studyBundle?.favorites?.length || 0})
                    </button>
                  </div>
                </div>

                {studyLoading ? (
                  <div style={{ padding: 24, textAlign: 'center', color: 'var(--ink-muted)', fontSize: 13 }}>
                    Cargando estudio de {selectedUser.displayName}…
                  </div>
                ) : studyBundle?.error ? (
                  <div style={{ padding: 14, color: '#a6342a', fontSize: 12.5 }}>Error: {studyBundle.error}</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 9, maxHeight: 500, overflowY: 'auto' }}>
                    {studyTab === 'highlights' && (
                      (studyBundle?.highlights || []).length === 0 ? (
                        <div style={{ padding: 20, textAlign: 'center', color: 'var(--ink-muted)', fontSize: 12.8 }}>Este usuario aún no tiene subrayados guardados.</div>
                      ) : studyBundle.highlights.map((h) => {
                        const col = HIGHLIGHT_COLORS.find((c) => c.id === h.color) || HIGHLIGHT_COLORS[0];
                        return (
                          <div key={h.id} style={{ padding: '10px 12px', borderRadius: 9, border: '1px solid var(--border)', borderLeft: `4px solid ${col.border || 'var(--gold)'}`, background: 'var(--bg-soft)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                <span className="badge-mn">MN {h.mn} · §{h.label}</span>
                                <span className="badge-gold" style={{ fontSize: 10 }}>{String(h.lang || 'es').toUpperCase()}</span>
                                <strong style={{ fontSize: 12.6 }}>{h.suttaTitle}</strong>
                              </div>
                              {onOpenSutta && (
                                <button className="btn" style={{ padding: '2px 8px', fontSize: 11 }} onClick={() => onOpenSutta(h.mn, h.label)}>
                                  <ExternalLink size={11} /> Ver
                                </button>
                              )}
                            </div>
                            <blockquote style={{ margin: '4px 0', paddingLeft: 10, borderLeft: '2px solid var(--border)', fontSize: 13, fontStyle: 'italic', color: 'var(--ink)' }}>
                              «{h.quote}»
                            </blockquote>
                            {h.note && (
                              <div style={{ marginTop: 6, padding: '6px 9px', borderRadius: 6, background: 'var(--bg-elev)', fontSize: 12.4, color: 'var(--ink)' }}>
                                <strong>Nota:</strong> {h.note}
                              </div>
                            )}
                            <div style={{ fontSize: 10.5, color: 'var(--ink-subtle)', marginTop: 4 }}>{formatRelativeTime(h.updatedAtMs)}</div>
                          </div>
                        );
                      })
                    )}

                    {studyTab === 'notes' && (
                      (studyBundle?.notes || []).length === 0 ? (
                        <div style={{ padding: 20, textAlign: 'center', color: 'var(--ink-muted)', fontSize: 12.8 }}>Este usuario aún no escribió notas personales.</div>
                      ) : studyBundle.notes.map((n) => (
                        <div key={n.id} style={{ padding: '10px 12px', borderRadius: 9, border: '1px solid var(--border)', background: 'var(--bg-soft)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span className="badge-mn">MN {n.mn}{n.label ? ` · §${n.label}` : ''}</span>
                              <strong style={{ fontSize: 12.6 }}>{n.suttaTitle}</strong>
                            </div>
                            {onOpenSutta && (
                              <button className="btn" style={{ padding: '2px 8px', fontSize: 11 }} onClick={() => onOpenSutta(n.mn, n.label)}>
                                <ExternalLink size={11} /> Ver
                              </button>
                            )}
                          </div>
                          <div style={{ fontSize: 13, color: 'var(--ink)', whiteSpace: 'pre-wrap', lineHeight: 1.52 }}>{n.text}</div>
                          <div style={{ fontSize: 10.5, color: 'var(--ink-subtle)', marginTop: 5 }}>{formatRelativeTime(n.updatedAtMs)}</div>
                        </div>
                      ))
                    )}

                    {studyTab === 'favorites' && (
                      (studyBundle?.favorites || []).length === 0 ? (
                        <div style={{ padding: 20, textAlign: 'center', color: 'var(--ink-muted)', fontSize: 12.8 }}>Este usuario aún no tiene marcadores guardados.</div>
                      ) : studyBundle.favorites.map((f) => (
                        <div key={f.id} style={{ padding: '9px 12px', borderRadius: 9, border: '1px solid var(--border)', background: 'var(--bg-soft)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 13 }}>
                              {f.mn ? `MN ${f.mn}${f.label ? ` · §${f.label}` : ''} — ` : ''}{f.title}
                            </div>
                            {f.excerpt && <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 2 }}>{f.excerpt}</div>}
                          </div>
                          {f.mn && onOpenSutta && (
                            <button className="btn" style={{ padding: '3px 8px', fontSize: 11 }} onClick={() => onOpenSutta(f.mn, f.label)}>
                              <ExternalLink size={11} /> Abrir
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: BETA FEEDBACK */}
      {sectionTab === 'feedback' && (
        <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 9 }}>
          {feedbackList.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 24, color: 'var(--ink-muted)', fontSize: 13 }}>
              Aún no hay mensajes de feedback enviados desde la app.
            </div>
          ) : feedbackList.map((fb) => (
            <div key={fb.id} style={{ padding: '10px 12px', borderRadius: 9, border: '1px solid var(--border)', background: 'var(--bg-soft)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="badge-gold">{fb.category || 'feedback'}</span>
                  {fb.mn > 0 && <span className="badge-mn">MN {fb.mn}{fb.label ? ` §${fb.label}` : ''}</span>}
                  <span style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>v{fb.appVersion || '?'}</span>
                  {fb.email && <span style={{ fontSize: 11.5, color: 'var(--accent)' }}>{fb.email}</span>}
                </div>
                <span style={{ fontSize: 11, color: 'var(--ink-subtle)' }}>{formatRelativeTime(fb.createdAtMs)}</span>
              </div>
              <div style={{ fontSize: 13, color: 'var(--ink)', whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>{fb.message}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
