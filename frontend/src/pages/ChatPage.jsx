import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const ChatPage = () => {
    const [messages, setMessages] = useState([
        { role: 'bot', content: "Hello! I'm AIXplore. Tell me what you want to do (e.g., 'create a presentation', 'write code', 'edit videos'), and I'll recommend the best AI tools for you." }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { role: 'user', content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            // In a real app, this would be your API call
            // const response = await fetch('/api/chat', { ... });
            // For now, we simulate a response since backend isn't ready

            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMsg.content })
            });

            const data = await response.json();

            // Fallback if backend not ready yet
            // setTimeout(() => {
            setMessages(prev => [...prev, { role: 'bot', content: data.response }]);
            //   setLoading(false);
            // }, 1500);

        } catch (error) {
            console.error("API Error", error);
            setMessages(prev => [...prev, { role: 'bot', content: "I'm having trouble connecting to the server. Please ensure the backend is running." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-screen pt-28 pb-4 max-w-6xl mx-auto w-full px-4">
            <div className="glass-panel flex-grow rounded-2xl overflow-hidden flex flex-col relative shadow-2xl">
                {/* Chat Area */}
                <div className="flex-grow overflow-y-auto p-4 md:p-8 space-y-6 scroll-smooth">
                    {messages.map((msg, index) => (
                        <div
                            key={index}
                            className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} animate-fade-in`}
                        >
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg ${msg.role === 'user' ? 'bg-gradient-to-br from-indigo-500 to-indigo-700' : 'bg-gradient-to-br from-pink-500 to-pink-700'}`}>
                                {msg.role === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
                            </div>

                            <div
                                className={`p-4 md:p-6 rounded-2xl max-w-[85%] shadow-md ${msg.role === 'user'
                                    ? 'bg-indigo-600/90 text-white'
                                    : 'bg-white/5 backdrop-blur-xl border border-white/10 text-gray-100'
                                    }`}
                            >
                                <div className="prose prose-invert max-w-none text-sm md:text-base leading-relaxed">
                                    <ReactMarkdown
                                        remarkPlugins={[remarkGfm]}
                                        components={{
                                            h3: ({ node, ...props }) => <h3 className="text-lg font-bold text-pink-400 mt-4 mb-2" {...props} />,
                                            strong: ({ node, ...props }) => <strong className="text-indigo-300 font-semibold" {...props} />,
                                            ul: ({ node, ...props }) => <ul className="list-disc pl-4 space-y-1 my-2" {...props} />,
                                            li: ({ node, ...props }) => <li className="marker:text-pink-500" {...props} />,
                                            p: ({ node, ...props }) => <p className="mb-2 last:mb-0" {...props} />,
                                            table: ({ node, ...props }) => <div className="overflow-x-auto my-4"><table className="min-w-full divide-y divide-white/10 border border-white/10 rounded-lg overflow-hidden" {...props} /></div>,
                                            th: ({ node, ...props }) => <th className="px-3 py-2 bg-white/10 text-left text-xs font-medium text-indigo-300 uppercase tracking-wider" {...props} />,
                                            td: ({ node, ...props }) => <td className="px-3 py-2 whitespace-normal text-sm border-t border-white/10" {...props} />,
                                        }}
                                    >
                                        {msg.content}
                                    </ReactMarkdown>
                                </div>
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="flex gap-4 animate-fade-in">
                            <div className="w-10 h-10 rounded-full bg-pink-600 flex items-center justify-center">
                                <Bot className="w-5 h-5" />
                            </div>
                            <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl flex items-center gap-2">
                                <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                                <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                                <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 border-t border-white/10 bg-black/20">
                    <form onSubmit={handleSubmit} className="flex gap-4">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask for an AI tool (e.g., 'Best AI for generating logos')..."
                            className="flex-grow bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-white/30"
                        />
                        <button
                            type="submit"
                            disabled={loading || !input.trim()}
                            className="p-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-all"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ChatPage;
