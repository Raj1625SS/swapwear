import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiSend, FiImage, FiSmile, FiArrowLeft } from 'react-icons/fi';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import PageLoader from '../components/PageLoader';

const EMOJIS = ['😀', '😂', '😍', '👍', '🙏', '🔥', '❤️', '😢', '🎉', '👗'];

const Chat = () => {
  const { swapId } = useParams();
  const { user } = useAuth();
  const { socket } = useSocket();
  const [messages, setMessages] = useState([]);
  const [swap, setSwap] = useState(null);
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEmoji, setShowEmoji] = useState(false);
  const [typingUser, setTypingUser] = useState(false);
  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [msgRes, swapsRes] = await Promise.all([
          api.get(`/messages/${swapId}`),
          api.get('/swaps'),
        ]);
        if (!active) return;
        setMessages(msgRes.data.messages);
        setSwap(swapsRes.data.swaps.find((s) => s._id === swapId));
      } catch {
        toast.error('Could not load conversation');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [swapId]);

  useEffect(() => {
    if (!socket) return;
    socket.emit('join_swap', swapId);

    const onMessage = (msg) => setMessages((prev) => [...prev, msg]);
    const onTyping = ({ isTyping }) => setTypingUser(isTyping);

    socket.on('new_message', onMessage);
    socket.on('typing', onTyping);

    return () => {
      socket.emit('leave_swap', swapId);
      socket.off('new_message', onMessage);
      socket.off('typing', onTyping);
    };
  }, [socket, swapId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleTyping = (val) => {
    setText(val);
    socket?.emit('typing', { swapId, isTyping: val.length > 0 });
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() && !image) return;
    try {
      const fd = new FormData();
      if (text.trim()) fd.append('text', text.trim());
      if (image) fd.append('image', image);
      await api.post(`/messages/${swapId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setText('');
      setImage(null);
      socket?.emit('typing', { swapId, isTyping: false });
    } catch {
      toast.error('Message failed to send');
    }
  };

  if (loading) return <PageLoader />;

  const otherPerson = swap ? (swap.requester._id === user._id ? swap.owner : swap.requester) : null;

  return (
    <div className="container" style={{ maxWidth: 720, paddingTop: 24, paddingBottom: 24 }}>
      <div className="card flex items-center gap-3" style={{ padding: 16, marginBottom: 16 }}>
        <Link to="/dashboard?tab=swaps" className="btn btn-ghost btn-sm" style={{ padding: 8 }}><FiArrowLeft /></Link>
        {otherPerson && (
          <>
            <img src={otherPerson.avatar?.url || `https://api.dicebear.com/7.x/initials/svg?seed=${otherPerson.name}`} alt="" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
            <div>
              <div style={{ fontWeight: 700 }}>{otherPerson.name}</div>
              <div className="text-muted" style={{ fontSize: '0.8rem' }}>{typingUser ? 'Typing...' : (swap?.requestedListing?.title || '')}</div>
            </div>
          </>
        )}
      </div>

      <div className="card flex flex-col gap-3" style={{ padding: 20, height: 460, overflowY: 'auto', marginBottom: 16 }}>
        {messages.map((m) => {
          const mine = m.sender._id === user._id;
          return (
            <div key={m._id} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start' }}>
              <div style={{
                maxWidth: '70%', padding: '10px 14px', borderRadius: 16,
                background: mine ? 'var(--color-primary)' : 'var(--color-surface-alt)',
                color: mine ? '#fff' : 'var(--color-ink)',
              }}>
                {m.image?.url && <img src={m.image.url} alt="" style={{ borderRadius: 10, marginBottom: m.text ? 6 : 0, maxWidth: 220 }} />}
                {m.text && <div style={{ fontSize: '0.92rem' }}>{m.text}</div>}
                <div style={{ fontSize: '0.68rem', opacity: 0.7, marginTop: 4, textAlign: 'right' }}>
                  {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {mine && m.seenBy?.length > 1 && ' · Seen'}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
        {messages.length === 0 && <p className="text-muted" style={{ textAlign: 'center', margin: 'auto' }}>Say hello and start negotiating your swap!</p>}
      </div>

      {image && (
        <div className="flex items-center gap-2" style={{ marginBottom: 8 }}>
          <img src={URL.createObjectURL(image)} alt="" style={{ width: 50, height: 50, borderRadius: 8, objectFit: 'cover' }} />
          <button className="btn btn-ghost btn-sm" onClick={() => setImage(null)}>Remove</button>
        </div>
      )}

      {showEmoji && (
        <div className="card flex gap-2" style={{ padding: 10, marginBottom: 8, flexWrap: 'wrap' }}>
          {EMOJIS.map((em) => (
            <button key={em} type="button" style={{ border: 'none', background: 'none', fontSize: '1.3rem', cursor: 'pointer' }} onClick={() => { setText((t) => t + em); setShowEmoji(false); }}>
              {em}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSend} className="flex items-center gap-2">
        <button type="button" className="btn btn-ghost btn-sm" style={{ padding: 10 }} onClick={() => fileInputRef.current.click()}><FiImage /></button>
        <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={(e) => setImage(e.target.files[0])} />
        <button type="button" className="btn btn-ghost btn-sm" style={{ padding: 10 }} onClick={() => setShowEmoji((s) => !s)}><FiSmile /></button>
        <input className="input" placeholder="Type a message..." value={text} onChange={(e) => handleTyping(e.target.value)} />
        <button className="btn btn-primary btn-sm" style={{ padding: 12 }}><FiSend /></button>
      </form>
    </div>
  );
};

export default Chat;
