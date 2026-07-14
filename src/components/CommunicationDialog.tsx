import React, { useEffect, useState, useRef } from 'react';
import { dbService } from '../lib/dbService';
import { Message } from '../types';
import { Send, RefreshCw, X, MessageSquare, AlertCircle, Calendar } from 'lucide-react';

interface CommunicationDialogProps {
  applicationId: string;
  candidateName: string;
  candidateEmail: string;
  senderType: 'HR' | 'CANDIDATE';
  onClose?: () => void;
}

export default function CommunicationDialog({
  applicationId,
  candidateName,
  candidateEmail,
  senderType,
  onClose
}: CommunicationDialogProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const data = await dbService.getMessages(applicationId);
      setMessages(data);
    } catch (err) {
      console.error('Error fetching messages:', err);
      setErrorMsg('Could not fetch message logs. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (applicationId) {
      fetchMessages();
    }
  }, [applicationId]);

  useEffect(() => {
    // Scroll to the bottom on load or new messages
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || sending) return;

    try {
      setSending(true);
      setErrorMsg('');
      const sentMessage = await dbService.addMessage(applicationId, senderType, text.trim());
      if (sentMessage) {
        setText('');
        // Instantly update UI locally
        setMessages(prev => [...prev, sentMessage]);
      }
    } catch (err) {
      console.error('Error sending message:', err);
      setErrorMsg('Failed to dispatch message. Please verify connectivity.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col bg-white border border-slate-200 rounded-xl shadow-lg w-full max-w-lg overflow-hidden h-[500px]">
      {/* Header */}
      <header className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-blue-400" />
          <div>
            <h3 className="text-xs font-black tracking-tight font-display">
              Recruitment Messenger
            </h3>
            <p className="text-[10px] text-slate-400">
              Candidate: <span className="text-white font-medium">{candidateName}</span> ({candidateEmail})
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchMessages}
            disabled={loading}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors disabled:opacity-50 cursor-pointer"
            title="Refresh Conversation"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title="Close Messenger"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* Messages Stream */}
      <main className="flex-1 p-4 overflow-y-auto bg-slate-50 flex flex-col gap-3">
        {loading && messages.length === 0 ? (
          <div className="flex-1 flex flex-col justify-center items-center gap-2">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[11px] text-slate-400 font-medium">Synching correspondence...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex-1 flex flex-col justify-center items-center text-center p-6 text-slate-400">
            <MessageSquare className="w-8 h-8 text-slate-300 mb-2" />
            <h4 className="text-xs font-bold text-slate-700 font-display">No Message Logs</h4>
            <p className="text-[10px] text-slate-500 mt-1 max-w-[220px]">
              No messages have been exchanged regarding this application dossier yet.
            </p>
          </div>
        ) : (
          messages.map(msg => {
            // Check if sender matches current viewer role
            const isSelf = msg.sender_type === senderType;
            const formattedTime = new Date(msg.created_at).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true
            });

            return (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[80%] ${
                  isSelf ? 'self-end items-end' : 'self-start items-start'
                }`}
              >
                {/* Sender badge */}
                <span className="text-[9px] font-bold text-slate-400 mb-1 font-mono uppercase tracking-widest">
                  {msg.sender_type} &bull; {formattedTime}
                </span>

                {/* Bubble */}
                <div
                  className={`px-4 py-2.5 rounded-2xl text-xs font-medium leading-relaxed shadow-xs ${
                    isSelf
                      ? 'bg-blue-600 text-white rounded-tr-none'
                      : 'bg-white text-slate-850 border border-slate-200 rounded-tl-none'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.message}</p>
                </div>
              </div>
            );
          })
        )}
        <div ref={chatEndRef} />
      </main>

      {/* Error alert if any */}
      {errorMsg && (
        <div className="px-4 py-1.5 bg-rose-50 border-t border-rose-100 flex items-center gap-1 text-[10px] text-rose-700 font-semibold">
          <AlertCircle className="w-3 h-3 text-rose-500 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Footer Text Area */}
      <footer className="p-3 bg-white border-t border-slate-200">
        <form onSubmit={handleSend} className="flex gap-2">
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            disabled={sending}
            placeholder={`Type message as ${senderType === 'HR' ? 'HR Recruiter' : 'Candidate'}...`}
            rows={1}
            className="flex-grow p-2 text-xs border border-slate-200 hover:border-slate-300 focus:border-blue-500 rounded-lg outline-hidden bg-slate-50 focus:bg-white resize-none max-h-20 transition-all font-medium"
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend(e);
              }
            }}
          />
          <button
            type="submit"
            disabled={!text.trim() || sending}
            className="inline-flex items-center justify-center p-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed shrink-0 shadow-xs cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </footer>
    </div>
  );
}
