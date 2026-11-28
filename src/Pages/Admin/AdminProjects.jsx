import { useEffect, useState } from 'react';
import {
    MdAdd, MdEdit, MdDelete, MdClose, MdImage, MdDragIndicator,
    MdSearch, MdCheck, MdSave, MdCloudUpload, MdLink, MdLanguage,
    MdCode, MdArticle, MdListAlt, MdCollections
} from 'react-icons/md';
import { confirmDelete } from '../../utils/confirm';
import { useToast } from '../../Context/ToastContext';
import {
    DndContext, closestCenter, PointerSensor, TouchSensor, useSensor, useSensors
} from '@dnd-kit/core';
import {
    SortableContext, useSortable, arrayMove, rectSortingStrategy
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const API = import.meta.env.VITE_API_URL;
const IMGBB_KEY = import.meta.env.VITE_IMGBB_API_KEY;

const TECH_OPTIONS = [
    'HTML', 'CSS', 'JavaScript', 'TypeScript',
    'React', 'Next.js', 'Vue.js', 'Angular',
    'Tailwind CSS', 'Bootstrap', 'DaisyUI', 'Framer Motion',
    'Node.js', 'Express js',
    'MongoDB', 'PostgreSQL', 'MySQL', 'Firebase', 'Supabase',
    'Redux', 'Zustand', 'React Query',
    'JWT', 'REST API', 'GraphQL',
    'Cloudinary', 'imgBB', 'Stripe',
    'Vercel', 'Netlify', 'Railway',
];

const emptyForm = {
    title: '', slug: '', description: '', imageURL: '',
    gallery: [], galleryUrlInput: '',
    techStack: [],
    liveLink: '', githubLink: '',
    challenges: '', futurePlans: '',
    features: '',
    durationFrom: '', durationTo: '',
    customTech: '',
};

const toggleTech = (tech, current) =>
    current.includes(tech)
        ? current.filter(t => t !== tech)
        : [...current, tech];

// Sortable project card
const SortableCard = ({ p, onEdit, onDelete }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: p._id,
        transition: {
            duration: 200,
            easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
        },
    });
    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
        zIndex: isDragging ? 50 : 'auto',
        willChange: 'transform',
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className="bg-gray-900/70 backdrop-blur-xl border border-white/10 hover:border-emerald-500/30 rounded-2xl overflow-hidden transition-colors flex flex-col"
        >
            <div className="relative h-44 bg-gray-950">
                {p.imageURL
                    ? <img src={p.imageURL} alt={p.title} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-gray-700"><MdImage size={40} /></div>
                }
                {p.gallery?.length > 0 && (
                    <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/70 backdrop-blur-sm border border-white/10 text-[11px] font-medium text-gray-200">
                        <MdCollections size={13} className="text-emerald-400" />
                        {p.gallery.length}
                    </span>
                )}
                <div
                    {...attributes}
                    {...listeners}
                    className="absolute top-2.5 right-2.5 p-1.5 bg-black/60 hover:bg-black/80 border border-white/10 rounded-lg cursor-grab active:cursor-grabbing text-gray-300 transition-all"
                    title="Drag to reorder"
                >
                    <MdDragIndicator size={18} />
                </div>
            </div>

            <div className="p-4 flex-1 flex flex-col">
                <div className="flex-1">
                    <h3 className="text-white font-semibold truncate">{p.title}</h3>
                    {p.slug && (
                        <p className="text-[11px] font-mono text-emerald-400/70 truncate mt-0.5">/project/{p.slug}</p>
                    )}
                    <p className="text-gray-400 text-xs mt-1.5 line-clamp-2 leading-relaxed">{p.description}</p>
                    <div className="flex flex-wrap gap-1 mt-3">
                        {p.techStack.slice(0, 3).map(t => (
                            <span key={t} className="text-[11px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                                {t}
                            </span>
                        ))}
                        {p.techStack.length > 3 && (
                            <span className="text-[11px] text-gray-500 px-1.5 py-0.5">+{p.techStack.length - 3}</span>
                        )}
                    </div>
                </div>

                <div className="flex gap-2 mt-4 pt-3 border-t border-white/5">
                    <button
                        onClick={() => onEdit(p)}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/25 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                    >
                        <MdEdit size={15} /> Edit
                    </button>
                    <button
                        onClick={() => onDelete(p._id, p.title)}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                    >
                        <MdDelete size={15} /> Delete
                    </button>
                </div>
            </div>
        </div>
    );
};

const AdminProjects = () => {
    const [projects, setProjects] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editId, setEditId] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');

    const { showSuccess, showError } = useToast();
    const token = localStorage.getItem('admin_token');
    const authHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
    );

    const fetchProjects = async () => {
        const res = await fetch(`${API}/projects`);
        const data = await res.json();
        setProjects(Array.isArray(data) ? data : []);
    };

    useEffect(() => { fetchProjects(); }, []);

    const filtered = projects.filter(p =>
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.techStack.some(t => t.toLowerCase().includes(search.toLowerCase()))
    );

    const uploadImage = async (file) => {
        setUploading(true);
        const fd = new FormData();
        fd.append('image', file);
        const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`, { method: 'POST', body: fd });
        const data = await res.json();
        setUploading(false);
        if (!data.success) throw new Error('Image upload failed');
        return data.data.url;
    };

    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
            const url = await uploadImage(file);
            setForm(f => ({ ...f, imageURL: url }));
        } catch {
            setError('Image upload failed. Check your imgBB API key.');
        } finally {
            e.target.value = '';
        }
    };

    const handleGalleryFilesChange = async (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;
        try {
            for (const file of files) {
                const url = await uploadImage(file);
                setForm(f => ({ ...f, gallery: [...(f.gallery || []), url] }));
            }
        } catch {
            setError('One or more gallery uploads failed. Check your imgBB API key.');
        } finally {
            e.target.value = '';
        }
    };

    const addGalleryUrl = () => {
        const val = form.galleryUrlInput.trim();
        if (!val) return;
        setForm(f => ({ ...f, gallery: [...(f.gallery || []), val], galleryUrlInput: '' }));
    };

    const parseDuration = (dur = '') => {
        const parts = dur.split('–').map(s => s.trim());
        return { durationFrom: parts[0] || '', durationTo: parts[1] || '' };
    };

    const openAdd = () => { setForm(emptyForm); setEditId(null); setError(''); setShowModal(true); };
    const openEdit = (p) => {
        setForm({
            title: p.title,
            slug: p.slug || '',
            description: p.description,
            imageURL: p.imageURL,
            gallery: Array.isArray(p.gallery) ? p.gallery : [],
            galleryUrlInput: '',
            techStack: Array.isArray(p.techStack) ? p.techStack : [],
            liveLink: p.liveLink || '',
            githubLink: p.githubLink || '',
            challenges: p.challenges || '',
            futurePlans: p.futurePlans || '',
            features: (p.features || []).join(', '),
            customTech: '',
            ...parseDuration(p.duration || ''),
        });
        setEditId(p._id); setError(''); setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true); setError('');

        const duration = form.durationFrom
            ? `${form.durationFrom}${form.durationTo ? ' – ' + form.durationTo : ''}`
            : '';

        const payload = {
            title: form.title,
            slug: form.slug.trim(),
            description: form.description,
            imageURL: form.imageURL,
            gallery: form.gallery || [],
            techStack: form.techStack,
            liveLink: form.liveLink,
            githubLink: form.githubLink,
            challenges: form.challenges,
            futurePlans: form.futurePlans,
            features: form.features.split(',').map(f => f.trim()).filter(Boolean),
            duration,
        };

        try {
            const url = editId ? `${API}/projects/${editId}` : `${API}/projects`;
            const method = editId ? 'PUT' : 'POST';
            const res = await fetch(url, { method, headers: authHeaders, body: JSON.stringify(payload) });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);
            setShowModal(false);
            fetchProjects();
            showSuccess(editId ? 'Project updated successfully' : 'Project created successfully');
        } catch (err) {
            setError(err.message);
            showError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id, title) => {
        const result = await confirmDelete(title);
        if (!result.isConfirmed) return;
        await fetch(`${API}/projects/${id}`, { method: 'DELETE', headers: authHeaders });
        fetchProjects();
        showSuccess('Project deleted successfully');
    };

    const handleDragEnd = async (event) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const oldIndex = projects.findIndex(p => p._id === active.id);
        const newIndex = projects.findIndex(p => p._id === over.id);
        const reordered = arrayMove(projects, oldIndex, newIndex);

        setProjects(reordered);

        await fetch(`${API}/projects/reorder`, {
            method: 'PATCH',
            headers: authHeaders,
            body: JSON.stringify(reordered.map((p, i) => ({ _id: p._id, order: i }))),
        });
    };

    const inputCls = "w-full bg-gray-900/90 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all";
    const labelCls = "block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5";
    const sectionCls = "bg-gray-950/60 border border-white/10 rounded-2xl p-5 space-y-4";

    const parsedFeatures = form.features.split(',').map(f => f.trim()).filter(Boolean);

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-white">Projects</h2>
                    <p className="text-gray-400 text-sm mt-0.5">
                        {search ? `${filtered.length} of ${projects.length} total` : `${projects.length} total projects`}
                    </p>
                </div>
                <button
                    onClick={openAdd}
                    className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
                >
                    <MdAdd size={20} /> Add Project
                </button>
            </div>

            {/* Search */}
            <div className="relative">
                <MdSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                <input
                    type="text"
                    placeholder="Search projects by title or tech..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full bg-gray-900/70 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 transition-all"
                />
            </div>

            {/* Sortable Grid */}
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={filtered.map(p => p._id)} strategy={rectSortingStrategy}>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {filtered.map(p => (
                            <SortableCard key={p._id} p={p} onEdit={openEdit} onDelete={handleDelete} />
                        ))}
                    </div>
                </SortableContext>
            </DndContext>

            {/* Create / Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-5">
                    <div className="bg-gray-900 border border-white/10 rounded-3xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
                        {/* Sticky Modal Header */}
                        <div className="flex items-center justify-between px-6 py-4 bg-gray-900/95 border-b border-white/10 shrink-0">
                            <div className="flex items-center gap-3.5 min-w-0">
                                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                                    {editId ? <MdEdit size={20} /> : <MdAdd size={22} />}
                                </div>
                                <div className="min-w-0">
                                    <h3 className="text-white font-bold text-lg truncate">
                                        {editId ? 'Edit Project' : 'Create New Project'}
                                    </h3>
                                    <p className="text-xs text-gray-400 truncate">
                                        {editId ? `Updating "${form.title || 'project'}"` : 'Fill in the details to publish a new portfolio project'}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer shrink-0"
                            >
                                <MdClose size={22} />
                            </button>
                        </div>

                        {/* Form Body */}
                        <form id="project-modal-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6">
                            {error && (
                                <div className="mb-5 text-red-400 text-sm bg-red-500/10 border border-red-500/25 px-4 py-3 rounded-xl">
                                    {error}
                                </div>
                            )}

                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                                {/* Left Column (7 cols) */}
                                <div className="lg:col-span-7 space-y-5">
                                    {/* Section 1: Basic Info */}
                                    <div className={sectionCls}>
                                        <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                                            <MdArticle className="text-emerald-400" size={18} />
                                            <h4 className="text-sm font-semibold text-white">Basic Information</h4>
                                        </div>

                                        <div>
                                            <label className={labelCls}>Project Title *</label>
                                            <input
                                                type="text"
                                                required
                                                value={form.title}
                                                placeholder="e.g. E-Commerce Platform"
                                                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                                                className={inputCls}
                                            />
                                        </div>

                                        <div>
                                            <label className={labelCls}>
                                                URL Slug <span className="normal-case text-gray-500 font-normal">(auto-generated if empty)</span>
                                            </label>
                                            <div className="flex items-center bg-gray-900/90 border border-white/10 rounded-xl overflow-hidden focus-within:border-emerald-500/50 focus-within:ring-1 focus-within:ring-emerald-500/20 transition-all">
                                                <span className="px-3 py-2.5 bg-gray-800/80 border-r border-white/10 text-xs font-mono text-gray-400 shrink-0">
                                                    /project/
                                                </span>
                                                <input
                                                    type="text"
                                                    value={form.slug}
                                                    placeholder="my-awesome-project"
                                                    onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
                                                    className="flex-1 bg-transparent px-3 py-2.5 text-white text-sm placeholder-gray-600 focus:outline-none font-mono"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className={labelCls}>Description *</label>
                                            <textarea
                                                required
                                                rows={4}
                                                value={form.description}
                                                placeholder="Describe the project purpose, architecture, and impact..."
                                                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                                                className={`${inputCls} resize-none leading-relaxed`}
                                            />
                                        </div>
                                    </div>

                                    {/* Section 2: Tech Stack */}
                                    <div className={sectionCls}>
                                        <div className="flex items-center justify-between pb-3 border-b border-white/10">
                                            <div className="flex items-center gap-2">
                                                <MdCode className="text-emerald-400" size={18} />
                                                <h4 className="text-sm font-semibold text-white">Tech Stack</h4>
                                            </div>
                                            <span className="text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 px-2.5 py-0.5 rounded-full">
                                                {form.techStack.length} selected
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap gap-1.5 p-3 bg-gray-900/80 border border-white/10 rounded-xl max-h-40 overflow-y-auto">
                                            {TECH_OPTIONS.map(tech => {
                                                const active = form.techStack.includes(tech);
                                                return (
                                                    <button
                                                        key={tech}
                                                        type="button"
                                                        onClick={() => setForm(f => ({ ...f, techStack: toggleTech(tech, f.techStack) }))}
                                                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                                                            active
                                                                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                                                                : 'bg-gray-800/70 text-gray-400 border-white/5 hover:border-white/20 hover:text-white'
                                                        }`}
                                                    >
                                                        {active && <MdCheck size={12} className="inline mr-1" />}
                                                        {tech}
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {form.techStack.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5 pt-1">
                                                {form.techStack.map(t => (
                                                    <span
                                                        key={t}
                                                        className="text-xs bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-lg flex items-center gap-1.5"
                                                    >
                                                        {t}
                                                        <button
                                                            type="button"
                                                            onClick={() => setForm(f => ({ ...f, techStack: f.techStack.filter(x => x !== t) }))}
                                                            className="hover:text-red-400 transition-colors cursor-pointer"
                                                        >
                                                            <MdClose size={13} />
                                                        </button>
                                                    </span>
                                                ))}
                                            </div>
                                        )}

                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={form.customTech}
                                                onChange={e => setForm(f => ({ ...f, customTech: e.target.value }))}
                                                onKeyDown={e => {
                                                    if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                        const val = form.customTech.trim();
                                                        if (val && !form.techStack.includes(val)) {
                                                            setForm(f => ({ ...f, techStack: [...f.techStack, val], customTech: '' }));
                                                        } else {
                                                            setForm(f => ({ ...f, customTech: '' }));
                                                        }
                                                    }
                                                }}
                                                placeholder="Add custom technology..."
                                                className={inputCls}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const val = form.customTech.trim();
                                                    if (val && !form.techStack.includes(val)) {
                                                        setForm(f => ({ ...f, techStack: [...f.techStack, val], customTech: '' }));
                                                    } else {
                                                        setForm(f => ({ ...f, customTech: '' }));
                                                    }
                                                }}
                                                className="px-4 py-2 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer"
                                            >
                                                + Add
                                            </button>
                                        </div>
                                    </div>

                                    {/* Section 3: Highlights, Challenges & Future Plans */}
                                    <div className={sectionCls}>
                                        <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                                            <MdListAlt className="text-emerald-400" size={18} />
                                            <h4 className="text-sm font-semibold text-white">Highlights &amp; Roadmap</h4>
                                        </div>

                                        <div>
                                            <label className={labelCls}>
                                                Key Features <span className="normal-case text-gray-500 font-normal">(comma separated)</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={form.features}
                                                placeholder="Real-time updates, Role-based access, Dark mode"
                                                onChange={e => setForm(f => ({ ...f, features: e.target.value }))}
                                                className={inputCls}
                                            />
                                            {parsedFeatures.length > 0 && (
                                                <div className="flex flex-wrap gap-1.5 mt-2">
                                                    {parsedFeatures.map((feat, idx) => (
                                                        <span key={idx} className="text-[11px] bg-gray-800 text-gray-300 border border-white/10 px-2 py-0.5 rounded-md">
                                                            {feat}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div>
                                                <label className={labelCls}>Challenges Faced</label>
                                                <textarea
                                                    rows={3}
                                                    value={form.challenges}
                                                    placeholder="Technical hurdles solved..."
                                                    onChange={e => setForm(f => ({ ...f, challenges: e.target.value }))}
                                                    className={`${inputCls} resize-none`}
                                                />
                                            </div>
                                            <div>
                                                <label className={labelCls}>Future Plans</label>
                                                <textarea
                                                    rows={3}
                                                    value={form.futurePlans}
                                                    placeholder="Upcoming improvements..."
                                                    onChange={e => setForm(f => ({ ...f, futurePlans: e.target.value }))}
                                                    className={`${inputCls} resize-none`}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column (5 cols) */}
                                <div className="lg:col-span-5 space-y-5">
                                    {/* Section 4: Media & Gallery */}
                                    <div className={sectionCls}>
                                        <div className="flex items-center justify-between pb-3 border-b border-white/10">
                                            <div className="flex items-center gap-2">
                                                <MdImage className="text-emerald-400" size={18} />
                                                <h4 className="text-sm font-semibold text-white">Cover &amp; Gallery</h4>
                                            </div>
                                            {uploading && (
                                                <span className="text-xs text-emerald-400 animate-pulse font-medium">Uploading...</span>
                                            )}
                                        </div>

                                        {/* Cover Image */}
                                        <div className="space-y-2.5">
                                            <label className={labelCls}>Cover Image</label>
                                            <div className="relative rounded-xl overflow-hidden bg-gray-900 border border-white/10 aspect-video flex items-center justify-center">
                                                {form.imageURL ? (
                                                    <>
                                                        <img src={form.imageURL} alt="Cover preview" className="w-full h-full object-cover" />
                                                        <button
                                                            type="button"
                                                            onClick={() => setForm(f => ({ ...f, imageURL: '' }))}
                                                            className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 hover:bg-red-500 text-white transition-colors cursor-pointer"
                                                            title="Remove cover"
                                                        >
                                                            <MdClose size={14} />
                                                        </button>
                                                    </>
                                                ) : (
                                                    <div className="text-center text-gray-600 p-4">
                                                        <MdImage size={32} className="mx-auto mb-1" />
                                                        <p className="text-xs">No cover selected</p>
                                                    </div>
                                                )}
                                            </div>

                                            <label className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-xs font-semibold cursor-pointer transition-all">
                                                <MdCloudUpload size={16} />
                                                <span>Upload Cover Image</span>
                                                <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" disabled={uploading} />
                                            </label>

                                            <input
                                                type="text"
                                                value={form.imageURL}
                                                onChange={e => setForm(f => ({ ...f, imageURL: e.target.value }))}
                                                placeholder="Or paste cover image URL..."
                                                className={`${inputCls} text-xs`}
                                            />
                                        </div>

                                        {/* Gallery Images */}
                                        <div className="pt-3 border-t border-white/10 space-y-2.5">
                                            <div className="flex items-center justify-between">
                                                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
                                                    Gallery Images
                                                </label>
                                                <span className="text-[11px] text-gray-500">{form.gallery?.length || 0} added</span>
                                            </div>

                                            <label className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl border border-dashed border-white/20 hover:border-emerald-500/40 bg-gray-900/50 hover:bg-emerald-500/5 text-gray-300 hover:text-emerald-400 text-xs font-medium cursor-pointer transition-all">
                                                <MdCollections size={16} />
                                                <span>Upload Multiple Images</span>
                                                <input type="file" accept="image/*" multiple onChange={handleGalleryFilesChange} className="hidden" disabled={uploading} />
                                            </label>

                                            <div className="flex gap-2">
                                                <input
                                                    type="text"
                                                    value={form.galleryUrlInput}
                                                    onChange={e => setForm(f => ({ ...f, galleryUrlInput: e.target.value }))}
                                                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addGalleryUrl(); } }}
                                                    placeholder="Paste gallery image URL..."
                                                    className="flex-1 bg-gray-900/90 border border-white/10 rounded-xl px-3 py-2 text-white text-xs placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 transition-all"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={addGalleryUrl}
                                                    className="px-3 py-2 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0"
                                                >
                                                    + Add
                                                </button>
                                            </div>

                                            {form.gallery?.length > 0 && (
                                                <div className="grid grid-cols-3 gap-2 pt-1">
                                                    {form.gallery.map((url, idx) => (
                                                        <div key={idx} className="relative group rounded-xl overflow-hidden border border-white/10 h-20 bg-gray-900">
                                                            <img src={url} alt={`gallery-${idx}`} className="w-full h-full object-cover" />
                                                            <button
                                                                type="button"
                                                                onClick={() => setForm(f => ({ ...f, gallery: f.gallery.filter((_, i) => i !== idx) }))}
                                                                className="absolute top-1 right-1 p-1 rounded-full bg-black/75 text-white hover:bg-red-500 transition-colors cursor-pointer"
                                                                title="Remove image"
                                                            >
                                                                <MdClose size={12} />
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Section 5: Links & Duration */}
                                    <div className={sectionCls}>
                                        <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                                            <MdLink className="text-emerald-400" size={18} />
                                            <h4 className="text-sm font-semibold text-white">Links &amp; Duration</h4>
                                        </div>

                                        <div>
                                            <label className={labelCls}>Live Demo URL</label>
                                            <div className="relative">
                                                <MdLanguage className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/70" size={16} />
                                                <input
                                                    type="text"
                                                    value={form.liveLink}
                                                    placeholder="https://..."
                                                    onChange={e => setForm(f => ({ ...f, liveLink: e.target.value }))}
                                                    className={`${inputCls} pl-10`}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className={labelCls}>GitHub Repository</label>
                                            <div className="relative">
                                                <MdCode className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400/70" size={16} />
                                                <input
                                                    type="text"
                                                    value={form.githubLink}
                                                    placeholder="https://github.com/..."
                                                    onChange={e => setForm(f => ({ ...f, githubLink: e.target.value }))}
                                                    className={`${inputCls} pl-10`}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3 pt-1">
                                            <div>
                                                <label className="block text-xs text-gray-400 mb-1">From</label>
                                                <input
                                                    type="month"
                                                    value={form.durationFrom}
                                                    onChange={e => setForm(f => ({ ...f, durationFrom: e.target.value }))}
                                                    className={`${inputCls} px-3 [color-scheme:dark]`}
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs text-gray-400 mb-1">To (optional)</label>
                                                <input
                                                    type="month"
                                                    value={form.durationTo}
                                                    onChange={e => setForm(f => ({ ...f, durationTo: e.target.value }))}
                                                    className={`${inputCls} px-3 [color-scheme:dark]`}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </form>

                        {/* Sticky Modal Footer */}
                        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-gray-900/95 border-t border-white/10 shrink-0">
                            <span className="text-xs text-gray-500 hidden sm:inline">* Required fields</span>
                            <div className="flex items-center gap-3 ml-auto w-full sm:w-auto">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 text-sm font-medium transition-all cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    form="project-modal-form"
                                    disabled={saving || uploading}
                                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-white font-semibold text-sm shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
                                >
                                    <MdSave size={17} />
                                    {saving ? 'Saving...' : editId ? 'Save Changes' : 'Create Project'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminProjects;
