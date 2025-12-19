import React from 'react';

const categories = [
    { name: 'Coding', count: 12, tools: ['GitHub Copilot', 'Cursor', 'Tabnine'] },
    { name: 'Presentation', count: 8, tools: ['Beautiful.ai', 'Gamma', 'SlidesAI'] },
    { name: 'Reasoning', count: 5, tools: ['ChatGPT (o1)', 'Claude 3.5', 'Gemini Pro'] },
    { name: 'Image Gen', count: 15, tools: ['Midjourney', 'DALL-E 3', 'Leonardo.ai'] },
    { name: 'Video', count: 10, tools: ['Runway Gen-2', 'Pika Labs', 'Sora'] },
    { name: 'Voice', count: 7, tools: ['ElevenLabs', 'Murf.ai', 'Play.ht'] },
];

const ExplorePage = () => {
    return (
        <div className="space-y-8 animate-fade-in">
            <h2 className="text-3xl font-bold">Explore Categories</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {categories.map((cat, idx) => (
                    <div key={idx} className="glass-card p-6 space-y-3 cursor-pointer group">
                        <div className="flex justify-between items-center">
                            <h3 className="text-xl font-semibold group-hover:text-indigo-400 transition-colors">{cat.name}</h3>
                            <span className="text-xs bg-white/10 px-2 py-1 rounded-full">{cat.count} Tools</span>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-2">
                            {cat.tools.map((t, i) => (
                                <span key={i} className="text-xs border border-white/20 px-2 py-1 rounded text-white/60">
                                    {t}
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ExplorePage;
