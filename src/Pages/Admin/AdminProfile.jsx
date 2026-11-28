import { useEffect, useState } from 'react';
import {
    MdAdd, MdDelete, MdSave, MdPerson, MdBuild, MdMiscellaneousServices,
    MdWeb, MdOutlineAppSettingsAlt, MdOutlineBuildCircle, MdCode,
    MdDesignServices, MdStorage, MdPictureAsPdf, MdOpenInNew, MdImage,
    MdLocationOn, MdTranslate, MdTrackChanges, MdEmail, MdCloudUpload,
    MdCheckCircle, MdLink, MdClose
} from 'react-icons/md';
import { useToast } from '../../Context/ToastContext';

const API = import.meta.env.VITE_API_URL;
const IMGBB_KEY = import.meta.env.VITE_IMGBB_API_KEY;

const SERVICE_ICONS = [
    { key: 'MdWeb', label: 'Web Developer', icon: <MdWeb /> },
    { key: 'MdOutlineAppSettingsAlt', label: 'App Developer', icon: <MdOutlineAppSettingsAlt /> },
    { key: 'MdOutlineBuildCircle', label: 'DevOps Engineer', icon: <MdOutlineBuildCircle /> },
    { key: 'MdCode', label: 'Software Engineer', icon: <MdCode /> },
    { key: 'MdDesignServices', label: 'UI/UX Designer', icon: <MdDesignServices /> },
    { key: 'MdStorage', label: 'Backend / DB Engineer', icon: <MdStorage /> },
];

const defaultProfile = {
    name: '', tagline: '', bio: '', location: '', languages: '', focus: '',
    skillCategories: [],
    services: [],
    cvUrl: '',
    heroImage: '',
    typewriterWords: [],
    email: '',
    availableForWork: true,
    availabilityText: 'Available for Hire',
};

const AdminProfile = () => {
    const [profile, setProfile] = useState(defaultProfile);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploadingHero, setUploadingHero] = useState(false);
    const [activeTab, setActiveTab] = useState('about');
    const [newWord, setNewWord] = useState('');

    const { showSuccess, showError } = useToast();
    const token = localStorage.getItem('admin_token');
    const authHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

    useEffect(() => {
        fetch(`${API}/profile`)
            .then(r => r.json())
            .then(data => { if (data._id) setProfile({ ...defaultProfile, ...data }); })
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    const save = async () => {
        setSaving(true);
        try {
            const res = await fetch(`${API}/profile`, {
                method: 'PUT',
                headers: authHeaders,
                body: JSON.stringify(profile),
            });
            if (!res.ok) throw new Error('Failed to save profile');
            showSuccess('Profile saved successfully');
        } catch (err) {
            showError(err.message || 'Failed to save profile');
        } finally {
            setSaving(false);
        }
    };

    const handleHeroImageUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingHero(true);
        try {
            const fd = new FormData();
            fd.append('image', file);
            const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`, { method: 'POST', body: fd });
            const data = await res.json();
            if (!data.success) throw new Error('Upload failed');
            setProfile(p => ({ ...p, heroImage: data.data.url }));
            showSuccess('Hero image uploaded');
        } catch {
            showError('Image upload failed. Check your imgBB API key.');
        } finally {
            setUploadingHero(false);
            e.target.value = '';
        }
    };

    // ── Skill helpers ──
    const addCategory = () =>
        setProfile(p => ({ ...p, skillCategories: [...p.skillCategories, { title: '', skills: [] }] }));

    const removeCategory = (ci) =>
        setProfile(p => ({ ...p, skillCategories: p.skillCategories.filter((_, i) => i !== ci) }));

    const updateCategory = (ci, val) =>
        setProfile(p => {
            const cats = [...p.skillCategories];
            cats[ci] = { ...cats[ci], title: val };
            return { ...p, skillCategories: cats };
        });

    const addSkill = (ci) =>
        setProfile(p => {
            const cats = [...p.skillCategories];
            cats[ci] = { ...cats[ci], skills: [...cats[ci].skills, { name: '', percentage: 80 }] };
            return { ...p, skillCategories: cats };
        });

    const removeSkill = (ci, si) =>
        setProfile(p => {
            const cats = [...p.skillCategories];
            cats[ci] = { ...cats[ci], skills: cats[ci].skills.filter((_, i) => i !== si) };
            return { ...p, skillCategories: cats };
        });

    const updateSkill = (ci, si, field, val) =>
        setProfile(p => {
            const cats = [...p.skillCategories];
            const skills = [...cats[ci].skills];
            skills[si] = { ...skills[si], [field]: field === 'percentage' ? Number(val) : val };
            cats[ci] = { ...cats[ci], skills };
            return { ...p, skillCategories: cats };
        });

    // ── Service helpers ──
    const addService = () =>
        setProfile(p => ({ ...p, services: [...p.services, { title: '', desc: '', icon: 'MdWeb' }] }));

    const removeService = (i) =>
        setProfile(p => ({ ...p, services: p.services.filter((_, idx) => idx !== i) }));

    const updateService = (i, field, val) =>
        setProfile(p => {
            const services = [...p.services];
            services[i] = { ...services[i], [field]: val };
            return { ...p, services };
        });

    const addTypewriterWord = () => {
        const val = newWord.trim();
        if (!val) return;
        setProfile(p => ({ ...p, typewriterWords: [...(p.typewriterWords || []), val] }));
        setNewWord('');
    };

    const inputCls = "w-full bg-gray-950/70 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all";
    const labelCls = "block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5";
    const cardCls = "bg-gray-900/70 backdrop-blur-xl border border-white/10 rounded-2xl p-6";

    const tabs = [
        { id: 'about', label: 'About Me', icon: <MdPerson size={17} /> },
        { id: 'hero', label: 'Hero Section', icon: <MdImage size={17} />, count: profile.typewriterWords?.length || 0 },
        { id: 'skills', label: 'Skills', icon: <MdBuild size={17} />, count: profile.skillCategories?.length || 0 },
        { id: 'services', label: 'Services', icon: <MdMiscellaneousServices size={17} />, count: profile.services?.length || 0 },
        { id: 'cv', label: 'CV / Resume', icon: <MdPictureAsPdf size={17} /> },
    ];

    if (loading) {
        return (
            <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
                <div className="h-16 bg-gray-900/60 border border-white/10 rounded-2xl" />
                <div className="h-14 bg-gray-900/60 border border-white/10 rounded-2xl" />
                <div className="h-80 bg-gray-900/60 border border-white/10 rounded-2xl" />
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-6 pb-8">
            {/* Header Card */}
            <div className="bg-gray-900/70 backdrop-blur-xl border border-white/10 rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 overflow-hidden">
                        {profile.heroImage ? (
                            <img src={profile.heroImage} alt={profile.name || 'Profile'} className="w-full h-full object-cover" />
                        ) : (
                            <MdPerson size={24} />
                        )}
                    </div>
                    <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                                {profile.name || 'Profile Settings'}
                            </h2>
                            <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full border ${
                                (profile.availableForWork ?? true)
                                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                    : 'bg-gray-800 text-gray-400 border-white/10'
                            }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${(profile.availableForWork ?? true) ? 'bg-emerald-400 animate-pulse' : 'bg-gray-500'}`} />
                                {(profile.availableForWork ?? true) ? (profile.availabilityText || 'Available for Hire') : 'Not Available'}
                            </span>
                        </div>
                        <p className="text-gray-400 text-sm mt-0.5">
                            Manage your public bio, hero card, technical skills, services &amp; resume
                        </p>
                    </div>
                </div>

                <button
                    onClick={save}
                    disabled={saving || uploadingHero}
                    className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
                >
                    <MdSave size={18} />
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex md:grid md:grid-cols-5 gap-2 overflow-x-auto no-scrollbar bg-gray-900/70 backdrop-blur-xl border border-white/10 rounded-2xl p-1.5">
                {tabs.map(t => {
                    const isActive = activeTab === t.id;
                    return (
                        <button
                            key={t.id}
                            onClick={() => setActiveTab(t.id)}
                            className={`shrink-0 whitespace-nowrap flex items-center justify-center gap-2 py-2.5 px-4 md:px-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                                isActive
                                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                            }`}
                        >
                            {t.icon}
                            <span>{t.label}</span>
                            {typeof t.count === 'number' && (
                                <span className={`text-[11px] px-1.5 py-0.2 rounded-md font-semibold ${
                                    isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-gray-800 text-gray-500'
                                }`}>
                                    {t.count}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* ── ABOUT ME ── */}
            {activeTab === 'about' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left: Identity & Bio */}
                    <div className={`lg:col-span-8 ${cardCls} space-y-5`}>
                        <div className="flex items-center gap-2.5 pb-4 border-b border-white/10">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                                <MdPerson size={18} />
                            </div>
                            <div>
                                <h3 className="text-white font-semibold text-base">Identity &amp; Biography</h3>
                                <p className="text-xs text-gray-500">Shown on your About page and profile headers</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className={labelCls}>Full Name</label>
                                <input
                                    value={profile.name}
                                    onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
                                    placeholder="Asif Al Fattha Fahim"
                                    className={inputCls}
                                />
                            </div>
                            <div>
                                <label className={labelCls}>Professional Tagline</label>
                                <input
                                    value={profile.tagline}
                                    onChange={e => setProfile(p => ({ ...p, tagline: e.target.value }))}
                                    placeholder="MERN Stack Developer"
                                    className={inputCls}
                                />
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Bio</label>
                                <span className="text-xs text-gray-500">{(profile.bio || '').length} chars</span>
                            </div>
                            <textarea
                                rows={6}
                                value={profile.bio}
                                onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))}
                                placeholder="Write a compelling introduction about your background, skills, and passion..."
                                className={`${inputCls} resize-none leading-relaxed`}
                            />
                        </div>
                    </div>

                    {/* Right: Quick Facts */}
                    <div className={`lg:col-span-4 ${cardCls} space-y-5 h-fit`}>
                        <div className="flex items-center gap-2.5 pb-4 border-b border-white/10">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                                <MdTrackChanges size={18} />
                            </div>
                            <div>
                                <h3 className="text-white font-semibold text-base">Quick Highlights</h3>
                                <p className="text-xs text-gray-500">Key metadata cards</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className={labelCls}>Location</label>
                                <div className="relative">
                                    <MdLocationOn className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/70" size={17} />
                                    <input
                                        value={profile.location}
                                        placeholder="Dhaka, Bangladesh"
                                        onChange={e => setProfile(p => ({ ...p, location: e.target.value }))}
                                        className={`${inputCls} pl-10`}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className={labelCls}>Languages</label>
                                <div className="relative">
                                    <MdTranslate className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/70" size={17} />
                                    <input
                                        value={profile.languages}
                                        placeholder="Bangla, English"
                                        onChange={e => setProfile(p => ({ ...p, languages: e.target.value }))}
                                        className={`${inputCls} pl-10`}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className={labelCls}>Current Focus</label>
                                <div className="relative">
                                    <MdTrackChanges className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/70" size={17} />
                                    <input
                                        value={profile.focus}
                                        placeholder="Full-Stack Development"
                                        onChange={e => setProfile(p => ({ ...p, focus: e.target.value }))}
                                        className={`${inputCls} pl-10`}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── HERO SECTION ── */}
            {activeTab === 'hero' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left Column: Availability, Email, Typewriter */}
                    <div className="lg:col-span-7 space-y-6">
                        {/* Availability & Contact */}
                        <div className={`${cardCls} space-y-5`}>
                            <div className="flex items-center gap-2.5 pb-4 border-b border-white/10">
                                <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                                    <MdCheckCircle size={18} />
                                </div>
                                <div>
                                    <h3 className="text-white font-semibold text-base">Availability &amp; Contact</h3>
                                    <p className="text-xs text-gray-500">Controls Hero Card status badge &amp; Copy Email action</p>
                                </div>
                            </div>

                            {/* Custom Emerald Toggle */}
                            <div className="bg-gray-950/60 border border-white/10 rounded-xl p-4 space-y-4">
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <p className="text-sm font-medium text-white">Open to Work Badge</p>
                                        <p className="text-xs text-gray-500 mt-0.5">Display a live availability pill on your Hero Card</p>
                                    </div>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={profile.availableForWork ?? true}
                                        onClick={() => setProfile(p => ({ ...p, availableForWork: !(p.availableForWork ?? true) }))}
                                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                                            (profile.availableForWork ?? true) ? 'bg-emerald-500' : 'bg-gray-700'
                                        }`}
                                    >
                                        <span
                                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                                                (profile.availableForWork ?? true) ? 'translate-x-5' : 'translate-x-0'
                                            }`}
                                        />
                                    </button>
                                </div>

                                {(profile.availableForWork ?? true) && (
                                    <div className="pt-2 border-t border-white/5">
                                        <label className={labelCls}>Badge Label</label>
                                        <input
                                            value={profile.availabilityText || ''}
                                            onChange={e => setProfile(p => ({ ...p, availabilityText: e.target.value }))}
                                            placeholder="Available for Hire"
                                            className={inputCls}
                                        />
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className={labelCls}>Public Contact Email</label>
                                <div className="relative">
                                    <MdEmail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/70" size={17} />
                                    <input
                                        type="email"
                                        value={profile.email || ''}
                                        onChange={e => setProfile(p => ({ ...p, email: e.target.value }))}
                                        placeholder="yourname@gmail.com"
                                        className={`${inputCls} pl-10`}
                                    />
                                </div>
                                <p className="text-xs text-gray-500 mt-1.5">Used by the one-click Copy Email button on Hero Card &amp; Contact page.</p>
                            </div>
                        </div>

                        {/* Typewriter Words */}
                        <div className={`${cardCls} space-y-4`}>
                            <div className="flex items-center justify-between pb-4 border-b border-white/10">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                                        <MdCode size={18} />
                                    </div>
                                    <div>
                                        <h3 className="text-white font-semibold text-base">Typewriter Phrases</h3>
                                        <p className="text-xs text-gray-500">Rotating titles displayed below your name</p>
                                    </div>
                                </div>
                                <span className="text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                                    {(profile.typewriterWords || []).length} items
                                </span>
                            </div>

                            <div className="space-y-2">
                                {(profile.typewriterWords || []).length === 0 ? (
                                    <p className="text-xs text-gray-500 text-center py-4 bg-gray-950/40 rounded-xl border border-dashed border-white/10">
                                        No typewriter phrases added yet. Add one below.
                                    </p>
                                ) : (
                                    (profile.typewriterWords || []).map((word, i) => (
                                        <div key={i} className="flex items-center gap-2.5 bg-gray-950/60 border border-white/10 rounded-xl px-3.5 py-2 group">
                                            <span className="text-[11px] font-mono text-emerald-400/70 w-5">{String(i + 1).padStart(2, '0')}</span>
                                            <span className="flex-1 text-white text-sm truncate">{word}</span>
                                            <button
                                                type="button"
                                                onClick={() => setProfile(p => ({ ...p, typewriterWords: p.typewriterWords.filter((_, idx) => idx !== i) }))}
                                                className="p-1.5 rounded-lg text-gray-500 hover:bg-red-500/15 hover:text-red-400 transition-all cursor-pointer"
                                                title="Remove phrase"
                                            >
                                                <MdDelete size={16} />
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>

                            <div className="flex gap-2 pt-1">
                                <input
                                    type="text"
                                    value={newWord}
                                    onChange={e => setNewWord(e.target.value)}
                                    placeholder="e.g. MERN Stack Developer"
                                    className={inputCls}
                                    onKeyDown={e => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            addTypewriterWord();
                                        }
                                    }}
                                />
                                <button
                                    type="button"
                                    onClick={addTypewriterWord}
                                    className="px-4 py-2.5 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 rounded-xl text-sm font-semibold transition-all shrink-0 flex items-center gap-1 cursor-pointer"
                                >
                                    <MdAdd size={18} /> Add
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Hero Image */}
                    <div className={`lg:col-span-5 ${cardCls} space-y-4 h-fit`}>
                        <div className="flex items-center gap-2.5 pb-4 border-b border-white/10">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                                <MdImage size={18} />
                            </div>
                            <div>
                                <h3 className="text-white font-semibold text-base">Hero Portrait</h3>
                                <p className="text-xs text-gray-500">Upload or paste direct image URL</p>
                            </div>
                        </div>

                        <div className="relative rounded-2xl overflow-hidden bg-gray-950/70 border border-white/10 aspect-[4/3] flex items-center justify-center">
                            {profile.heroImage ? (
                                <>
                                    <img src={profile.heroImage} alt="Hero preview" className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={() => setProfile(p => ({ ...p, heroImage: '' }))}
                                        className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-black/70 hover:bg-red-500 text-white transition-colors cursor-pointer"
                                        title="Clear image"
                                    >
                                        <MdClose size={16} />
                                    </button>
                                </>
                            ) : (
                                <div className="text-center p-6 text-gray-500">
                                    <MdImage size={36} className="mx-auto mb-2 text-gray-600" />
                                    <p className="text-xs">No hero image set</p>
                                </div>
                            )}
                        </div>

                        <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-sm font-medium cursor-pointer transition-all">
                            <MdCloudUpload size={18} />
                            <span>{uploadingHero ? 'Uploading to imgBB...' : 'Upload New Image'}</span>
                            <input type="file" accept="image/*" onChange={handleHeroImageUpload} className="hidden" disabled={uploadingHero} />
                        </label>

                        <div>
                            <label className={labelCls}>Or Image URL</label>
                            <input
                                value={profile.heroImage || ''}
                                onChange={e => setProfile(p => ({ ...p, heroImage: e.target.value }))}
                                placeholder="https://i.ibb.co/..."
                                className={inputCls}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* ── SKILLS ── */}
            {activeTab === 'skills' && (
                <div className="space-y-5">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        {profile.skillCategories.map((cat, ci) => (
                            <div key={ci} className={`${cardCls} space-y-4 flex flex-col`}>
                                <div className="flex items-center gap-3 pb-3 border-b border-white/10">
                                    <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400 shrink-0">
                                        <MdBuild size={16} />
                                    </div>
                                    <input
                                        value={cat.title}
                                        placeholder="Category (e.g. Frontend)"
                                        onChange={e => updateCategory(ci, e.target.value)}
                                        className="flex-1 bg-gray-950/70 border border-white/10 rounded-xl px-3.5 py-2 text-white text-sm font-semibold focus:outline-none focus:border-emerald-500/50 transition-all"
                                    />
                                    <span className="text-xs text-gray-500 font-medium shrink-0">{cat.skills.length}</span>
                                    <button
                                        onClick={() => removeCategory(ci)}
                                        className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all cursor-pointer shrink-0"
                                        title="Remove category"
                                    >
                                        <MdDelete size={16} />
                                    </button>
                                </div>

                                {/* Skills list */}
                                <div className="space-y-3 flex-1">
                                    {cat.skills.length === 0 && (
                                        <p className="text-xs text-gray-500 text-center py-4 bg-gray-950/40 rounded-xl border border-dashed border-white/10">
                                            No skills in this category yet.
                                        </p>
                                    )}
                                    {cat.skills.map((skill, si) => (
                                        <div key={si} className="bg-gray-950/60 border border-white/5 rounded-xl p-3 space-y-2">
                                            <div className="flex items-center gap-2">
                                                <input
                                                    value={skill.name}
                                                    placeholder="Skill name (e.g. React)"
                                                    onChange={e => updateSkill(ci, si, 'name', e.target.value)}
                                                    className="flex-1 min-w-0 bg-gray-900 border border-white/10 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-emerald-500/50 transition-all"
                                                />
                                                <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-lg text-xs font-bold w-12 text-center shrink-0">
                                                    {skill.percentage}%
                                                </span>
                                                <button
                                                    onClick={() => removeSkill(ci, si)}
                                                    className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all cursor-pointer shrink-0"
                                                    title="Remove skill"
                                                >
                                                    <MdDelete size={14} />
                                                </button>
                                            </div>
                                            <input
                                                type="range"
                                                min="0"
                                                max="100"
                                                value={skill.percentage}
                                                onChange={e => updateSkill(ci, si, 'percentage', e.target.value)}
                                                className="w-full accent-emerald-500 h-1.5 bg-gray-800 rounded-lg cursor-pointer"
                                            />
                                        </div>
                                    ))}
                                </div>

                                <button
                                    onClick={() => addSkill(ci)}
                                    className="w-full py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 text-xs font-semibold text-emerald-400 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                                >
                                    <MdAdd size={16} /> Add Skill
                                </button>
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={addCategory}
                        className="w-full py-4 border border-dashed border-white/15 hover:border-emerald-500/40 bg-gray-900/40 hover:bg-emerald-500/5 text-gray-400 hover:text-emerald-400 rounded-2xl text-sm font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                        <MdAdd size={19} /> Add Skill Category
                    </button>
                </div>
            )}

            {/* ── SERVICES ── */}
            {activeTab === 'services' && (
                <div className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {profile.services.map((svc, i) => (
                            <div key={i} className={`${cardCls} space-y-4`}>
                                <div className="flex items-start gap-3">
                                    <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-2xl shrink-0">
                                        {SERVICE_ICONS.find(ic => ic.key === svc.icon)?.icon || <MdWeb />}
                                    </div>
                                    <div className="flex-1 min-w-0 space-y-2">
                                        <input
                                            value={svc.title}
                                            placeholder="Service title"
                                            onChange={e => updateService(i, 'title', e.target.value)}
                                            className="w-full bg-gray-950/70 border border-white/10 rounded-xl px-3.5 py-2 text-white text-sm font-semibold focus:outline-none focus:border-emerald-500/50 transition-all"
                                        />
                                        <select
                                            value={svc.icon}
                                            onChange={e => updateService(i, 'icon', e.target.value)}
                                            className="w-full bg-gray-950/70 border border-white/10 rounded-xl px-3 py-1.5 text-gray-300 text-xs focus:outline-none focus:border-emerald-500/50 transition-all"
                                        >
                                            {SERVICE_ICONS.map(ic => (
                                                <option key={ic.key} value={ic.key} className="bg-gray-900 text-white">{ic.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <button
                                        onClick={() => removeService(i)}
                                        className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all cursor-pointer shrink-0"
                                        title="Remove service"
                                    >
                                        <MdDelete size={16} />
                                    </button>
                                </div>

                                <div>
                                    <label className={labelCls}>Description</label>
                                    <textarea
                                        rows={3}
                                        value={svc.desc}
                                        placeholder="Describe what this service includes..."
                                        onChange={e => updateService(i, 'desc', e.target.value)}
                                        className={`${inputCls} resize-none`}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={addService}
                        className="w-full py-4 border border-dashed border-white/15 hover:border-emerald-500/40 bg-gray-900/40 hover:bg-emerald-500/5 text-gray-400 hover:text-emerald-400 rounded-2xl text-sm font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                        <MdAdd size={19} /> Add Service
                    </button>
                </div>
            )}

            {/* ── CV / RESUME ── */}
            {activeTab === 'cv' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className={`lg:col-span-7 ${cardCls} space-y-5`}>
                        <div className="flex items-center gap-2.5 pb-4 border-b border-white/10">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                                <MdPictureAsPdf size={18} />
                            </div>
                            <div>
                                <h3 className="text-white font-semibold text-base">CV / Resume Link</h3>
                                <p className="text-xs text-gray-500">Direct PDF download URL used on your Hero Card</p>
                            </div>
                        </div>

                        <div>
                            <label className={labelCls}>Direct Download URL</label>
                            <div className="relative">
                                <MdLink className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/70" size={17} />
                                <input
                                    value={profile.cvUrl}
                                    onChange={e => setProfile(p => ({ ...p, cvUrl: e.target.value }))}
                                    placeholder="https://drive.google.com/uc?export=download&id=..."
                                    className={`${inputCls} pl-10`}
                                />
                            </div>
                        </div>

                        {profile.cvUrl && (
                            <div className="flex items-center gap-3 bg-gray-950/70 border border-emerald-500/25 rounded-xl px-4 py-3.5">
                                <div className="w-9 h-9 rounded-lg bg-red-500/15 border border-red-500/25 flex items-center justify-center text-red-400 shrink-0">
                                    <MdPictureAsPdf size={20} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-medium text-emerald-400">Active Resume Link</p>
                                    <p className="text-xs text-gray-400 truncate mt-0.5">{profile.cvUrl}</p>
                                </div>
                                <a
                                    href={profile.cvUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white text-xs font-medium transition-all shrink-0"
                                >
                                    <span>Test</span>
                                    <MdOpenInNew size={14} />
                                </a>
                            </div>
                        )}
                    </div>

                    <div className={`lg:col-span-5 ${cardCls} space-y-4 h-fit`}>
                        <h3 className="text-white font-semibold text-base pb-3 border-b border-white/10">Google Drive Setup Guide</h3>
                        <div className="space-y-3 text-xs text-gray-400">
                            <div className="flex items-start gap-3 bg-gray-950/60 border border-white/5 rounded-xl p-3">
                                <span className="w-6 h-6 rounded-md bg-emerald-500/15 text-emerald-400 font-mono font-bold flex items-center justify-center shrink-0">01</span>
                                <p className="leading-relaxed">Upload your PDF to Google Drive, right-click it, choose <span className="text-white font-medium">Share</span> and set access to <span className="text-white font-medium">Anyone with the link</span>.</p>
                            </div>
                            <div className="flex items-start gap-3 bg-gray-950/60 border border-white/5 rounded-xl p-3">
                                <span className="w-6 h-6 rounded-md bg-emerald-500/15 text-emerald-400 font-mono font-bold flex items-center justify-center shrink-0">02</span>
                                <p className="leading-relaxed">Copy the <span className="text-white font-medium">FILE_ID</span> from the share URL.</p>
                            </div>
                            <div className="flex items-start gap-3 bg-gray-950/60 border border-white/5 rounded-xl p-3">
                                <span className="w-6 h-6 rounded-md bg-emerald-500/15 text-emerald-400 font-mono font-bold flex items-center justify-center shrink-0">03</span>
                                <div className="min-w-0">
                                    <p className="leading-relaxed mb-1">Format your direct download link as:</p>
                                    <code className="block bg-gray-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-[11px] text-emerald-400 break-all">
                                        https://drive.google.com/uc?export=download&amp;id=FILE_ID
                                    </code>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminProfile;
