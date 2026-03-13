"use client";
import { useEffect, useState } from 'react';

function uuid() {
  // simple UUID v4-ish
  return 'xxxxxxxxyxxx4xxxyxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

export default function SessionGuard() {
  const [blocked, setBlocked] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const key = 'app_client_id';
    let clientId = localStorage.getItem(key);
    if (!clientId) {
      clientId = uuid();
      localStorage.setItem(key, clientId);
    }

    let stopped = false;

    const claim = async () => {
      try {
        const res = await fetch('/api/session/claim', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clientId })
        });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          setMessage(body && body.error ? body.error : 'App open elsewhere');
          setBlocked(true);
        } else {
          setBlocked(false);
          setMessage('');
        }
      } catch (e) {
        // network error -> allow in dev
        console.warn('Session claim failed', e);
      }
    };

    claim();

    const pingInterval = setInterval(() => {
      fetch('/api/session/ping', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId }) })
        .then(r => { if (!r.ok) setBlocked(true); })
        .catch(() => {});
    }, 20000);

    const release = () => {
      if (stopped) return;
      stopped = true;
      try { navigator.sendBeacon && navigator.sendBeacon('/api/session/release', JSON.stringify({ clientId })); } catch (e) {}
      fetch('/api/session/release', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId }) }).catch(()=>{});
    };

    window.addEventListener('beforeunload', release);
    window.addEventListener('pagehide', release);

    return () => {
      clearInterval(pingInterval);
      window.removeEventListener('beforeunload', release);
      window.removeEventListener('pagehide', release);
      release();
    };
  }, []);

  if (!blocked) return null;

  return (
    <div style={{position:'fixed',inset:0,display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(0,0,0,0.6)',zIndex:9999}}>
      <div style={{background:'#fff',padding:24,borderRadius:8,maxWidth:420,textAlign:'center'}}>
        <h2>App already open</h2>
        <p>{message || 'The application is currently opened in another browser or tab.'}</p>
      </div>
    </div>
  );
}
