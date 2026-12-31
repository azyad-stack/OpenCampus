import { useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { USE_MOCK } from '../api/courseService';

export default function CourseChat({ courseId }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      auteur: 'Système OpenCampus',
      contenu: 'Bienvenue dans le chat en temps réel du cours !',
      timestamp: new Date().toLocaleTimeString('fr-FR'),
    },
  ]);
  const [input, setInput] = useState('');
  const [connected, setConnected] = useState(USE_MOCK);
  const stompRef = useRef(null);

  useEffect(() => {
    if (USE_MOCK) return;

    const wsUrl = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws';
    const client = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      reconnectDelay: 5000,
      onConnect: () => {
        setConnected(true);
        client.subscribe(`/topic/cours/${courseId}`, (frame) => {
          const msg = JSON.parse(frame.body);
          setMessages((prev) => [...prev, msg]);
        });
      },
      onDisconnect: () => setConnected(false),
    });

    client.activate();
    stompRef.current = client;
    return () => client.deactivate();
  }, [courseId]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const payload = {
      auteur: user?.nom || 'Utilisateur',
      contenu: input.trim(),
      timestamp: new Date().toLocaleTimeString('fr-FR'),
    };

    if (USE_MOCK) {
      setMessages((prev) => [...prev, payload]);
    } else if (stompRef.current?.connected) {
      stompRef.current.publish({
        destination: `/app/cours/${courseId}/message`,
        body: JSON.stringify(payload),
      });
    }
    setInput('');
  };

  return (
    <div className="card chat-box">
      <div className="row-between">
        <h3>Chat Temps Réel</h3>
        <span className={`badge ${connected ? 'badge-success' : 'badge-warn'}`}>
          {connected ? 'Connecté' : 'Hors ligne'}
        </span>
      </div>
      <div className="chat-messages">
        {messages.map((m, idx) => (
          <div key={idx} className="chat-msg">
            <strong>{m.auteur}</strong> <small className="muted">{m.timestamp}</small>
            <p>{m.contenu}</p>
          </div>
        ))}
      </div>
      <form className="row-gap" onSubmit={sendMessage}>
        <input
          type="text"
          placeholder="Écrire un message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button className="btn btn-primary" type="submit">
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
