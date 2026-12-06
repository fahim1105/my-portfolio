import { useEffect, useState } from 'react';
import {
    MdAdd, MdEdit, MdDelete, MdClose, MdImage, MdSearch, MdSave,
    MdCloudUpload, MdArticle, MdVisibility, MdSchedule, MdCategory, MdLabel,
    MdDragIndicator, MdCalendarToday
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

const CATEGORIES = ['Development', 'MERN Stack', 'Frontend', 'Backend', 'DevOps', 'Tutorial', 'Case Study'];

const toDateInputValue = (dateVal) => {
    const d = dateVal ? new Date(dateVal) : new Date();
    if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
    return d.toISOString().slice(0, 10);
};

const formatDisplayDate = (dateVal) => {
    if (!dateVal) return '';
    return new Date(dateVal).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

const getEmptyForm = () => ({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    coverImage: '',
    category: 'Development',
    tags: '',
    readTime: '',
    published: true,
    publishedAt: toDateInputValue(),
});

const SortableBlogCard = ({ b, onEdit, onDelete }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: b._id,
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
            <div className="relative h-40 bg-gray-950">
                {b.coverImage ? (
                    <img src={b.coverImage} alt={b.title} className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-700">
                        <MdImage size={38} />
                    </div>
                )}
                <span className={`absolute top-2.5 left-2.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border backdrop-blur-sm ${
                    b.published
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                        : 'bg-gray-800/80 text-gray-300 border-white/15'
                }`}>
                    {b.published ? 'Published' : 'Draft'}
                </span>
                <div
                    {...attributes}
                    {...listeners}
                    className="absolute top-2.5 right-2.5 p-1.5 bg-black/60 hover:bg-black/80 border border-white/10 rounded-lg cursor-grab active:cursor-grabbing text-gray-300 transition-all"
                    title="Drag to reorder"
                >
                    <MdDragIndicator size={18} />
                </div>
                {b.category && (
                    <span className="absolute bottom-2.5 left-2.5 text-[11px] font-medium px-2.5 py-0.5 rounded-lg bg-black/70 text-gray-200 border border-white/10">
                        {b.category}
                    </span>
                )}
            </div>

            <div className="p-4 flex-1 flex flex-col">
                <div className="flex-1">
                    <h3 className="text-white font-semibold line-clamp-1">{b.title}</h3>
                    {b.slug && (
                        <p className="text-[11px] font-mono text-emerald-400/70 truncate mt-0.5">/blog/{b.slug}</p>
                    )}
                    <p className="text-gray-400 text-xs mt-1.5 line-clamp-2 leading-relaxed">
                        {b.excerpt || b.content?.slice(0, 110)}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-500 mt-3">
                        <span className="inline-flex items-center gap-1">
                            <MdCalendarToday size={12} className="text-emerald-400/70" />
                            {formatDisplayDate(b.publishedAt || b.createdAt)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <MdSchedule size={13} className="text-emerald-400/70" />
                            {b.readTime || '3 min read'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <MdVisibility size={13} className="text-emerald-400/70" />
                            {b.views || 0}
                        </span>
                    </div>
                </div>

                <div className="flex gap-2 mt-4 pt-3 border-t border-white/5">
                    <button
                        onClick={() => onEdit(b)}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/25 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                    >
                        <MdEdit size={15} /> Edit
                    </button>
                    <button
                        onClick={() => onDelete(b._id, b.title)}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                    >
                        <MdDelete size={15} /> Delete
                    </button>
                </div>
            </div>
        </div>
    );
};

const AdminBlogs = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState(getEmptyForm);
    const [editId, setEditId] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const { showSuccess, showError } = useToast();
    const token = localStorage.getItem('admin_token');
    const authHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
    );

    const fetchBlogs = async () => {
        try {
            const res = await fetch(`${API}/blogs/admin/all`, { headers: { Authorization: `Bearer ${token}` } });
            const data = await res.json();
            setBlogs(Array.isArray(data) ? data : []);
        } catch {
            setBlogs([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchBlogs(); }, []);

    const filtered = blogs.filter(b => {
        const matchesStatus =
            statusFilter === 'all' ||
            (statusFilter === 'published' && b.published) ||
            (statusFilter === 'draft' && !b.published);
        const q = search.toLowerCase();
        const matchesSearch = !q ||
            b.title?.toLowerCase().includes(q) ||
            b.category?.toLowerCase().includes(q) ||
            (b.tags || []).some(t => t.toLowerCase().includes(q));
        return matchesStatus && matchesSearch;
    });

    const handleCoverUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            const fd = new FormData();
            fd.append('image', file);
            const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`, { method: 'POST', body: fd });
            const data = await res.json();
            if (!data.success) throw new Error('Image upload failed');
            setForm(f => ({ ...f, coverImage: data.data.url }));
        } catch {
            setError('Cover upload failed. Check your imgBB API key.');
        } finally {
            setUploading(false);
            e.target.value = '';
        }
    };

    const openAdd = () => {
        setForm(getEmptyForm());
        setEditId(null);
        setError('');
        setShowModal(true);
    };

    const openEdit = (b) => {
        setForm({
            title: b.title || '',
            slug: b.slug || '',
            excerpt: b.excerpt || '',
            content: b.content || '',
            coverImage: b.coverImage || '',
            category: b.category || 'Development',
            tags: (b.tags || []).join(', '),
            readTime: b.readTime || '',
            published: b.published ?? true,
            publishedAt: toDateInputValue(b.publishedAt || b.createdAt),
        });
        setEditId(b._id);
        setError('');
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        const payload = {
            title: form.title.trim(),
            slug: form.slug.trim(),
            excerpt: form.excerpt.trim(),
            content: form.content,
            coverImage: form.coverImage.trim(),
            category: form.category.trim() || 'Development',
            tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
            readTime: form.readTime.trim(),
            published: form.published,
            publishedAt: form.publishedAt || undefined,
        };

        try {
            const url = editId ? `${API}/blogs/${editId}` : `${API}/blogs`;
            const method = editId ? 'PUT' : 'POST';
            const res = await fetch(url, { method, headers: authHeaders, body: JSON.stringify(payload) });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to save blog post');
            setShowModal(false);
            fetchBlogs();
            showSuccess(editId ? 'Blog post updated successfully' : 'Blog post created successfully');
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
        await fetch(`${API}/blogs/${id}`, { method: 'DELETE', headers: authHeaders });
        fetchBlogs();
        showSuccess('Blog post deleted');
    };

    const handleDragEnd = async (event) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const oldIndex = blogs.findIndex(b => b._id === active.id);
        const newIndex = blogs.findIndex(b => b._id === over.id);
        if (oldIndex === -1 || newIndex === -1) return;

        const reordered = arrayMove(blogs, oldIndex, newIndex);
        setBlogs(reordered);

        await fetch(`${API}/blogs/reorder`, {
            method: 'PATCH',
            headers: authHeaders,
            body: JSON.stringify(reordered.map((b, i) => ({ _id: b._id, order: i }))),
        });
    };

    const inputCls = "w-full bg-gray-900/90 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all";
    const labelCls = "block text-xs font-medium text-gray-400 uppercase tracking-wider mb-1.5";
    const sectionCls = "bg-gray-950/60 border border-white/10 rounded-2xl p-5 space-y-4";

    const parsedTags = form.tags.split(',').map(t => t.trim()).filter(Boolean);
    const publishedCount = blogs.filter(b => b.published).length;
    const draftCount = blogs.length - publishedCount;

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-white">Blogs</h2>
                    <p className="text-gray-400 text-sm mt-0.5">
                        {blogs.length} total &bull; {publishedCount} published &bull; {draftCount} drafts
                    </p>
                </div>
                <button
                    onClick={openAdd}
                    className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
                >
                    <MdAdd size={20} /> New Post
                </button>
            </div>

            {/* Search & Status Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <MdSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                    <input
                        type="text"
                        placeholder="Search posts by title, category, or tag..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full bg-gray-900/70 border border-white/10 rounded-xl pl-11 pr-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 transition-all"
                    />
                </div>
                <div className="flex gap-1.5 bg-gray-900/70 border border-white/10 rounded-xl p-1 shrink-0">
                    {[
                        { id: 'all', label: 'All' },
                        { id: 'published', label: 'Published' },
                        { id: 'draft', label: 'Drafts' },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setStatusFilter(tab.id)}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                                statusFilter === tab.id
                                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                    : 'text-gray-400 hover:text-white border border-transparent'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Sortable Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 animate-pulse">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="h-64 bg-gray-900/60 border border-white/10 rounded-2xl" />
                    ))}
                </div>
            ) : filtered.length === 0 ? (
                <div className="bg-gray-900/60 border border-dashed border-white/10 rounded-2xl p-12 text-center space-y-2">
                    <MdArticle size={36} className="mx-auto text-gray-600" />
                    <p className="text-gray-400 text-sm">No blog posts found.</p>
                </div>
            ) : (
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext items={filtered.map(b => b._id)} strategy={rectSortingStrategy}>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {filtered.map(b => (
                                <SortableBlogCard key={b._id} b={b} onEdit={openEdit} onDelete={handleDelete} />
                            ))}
                        </div>
                    </SortableContext>
                </DndContext>
            )}

            {/* Create / Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-5">
                    <div className="bg-gray-900 border border-white/10 rounded-3xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 bg-gray-900/95 border-b border-white/10 shrink-0">
                            <div className="flex items-center gap-3.5 min-w-0">
                                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                                    {editId ? <MdEdit size={20} /> : <MdAdd size={22} />}
                                </div>
                                <div className="min-w-0">
                                    <h3 className="text-white font-bold text-lg truncate">
                                        {editId ? 'Edit Blog Post' : 'Write New Post'}
                                    </h3>
                                    <p className="text-xs text-gray-400 truncate">
                                        Supports Markdown formatting (# headings, **bold**, ```code```)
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

                        {/* Body */}
                        <form id="blog-modal-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6">
                            {error && (
                                <div className="mb-5 text-red-400 text-sm bg-red-500/10 border border-red-500/25 px-4 py-3 rounded-xl">
                                    {error}
                                </div>
                            )}

                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                                {/* Left (7 cols) */}
                                <div className="lg:col-span-7 space-y-5">
                                    <div className={sectionCls}>
                                        <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                                            <MdArticle className="text-emerald-400" size={18} />
                                            <h4 className="text-sm font-semibold text-white">Article Content</h4>
                                        </div>

                                        <div>
                                            <label className={labelCls}>Title *</label>
                                            <input
                                                type="text"
                                                required
                                                value={form.title}
                                                placeholder="e.g. How I Built JWT Authentication in Express"
                                                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                                                className={inputCls}
                                            />
                                        </div>

                                        <div>
                                            <label className={labelCls}>
                                                URL Slug <span className="normal-case text-gray-500 font-normal">(auto-generated if empty)</span>
                                            </label>
                                            <div className="flex items-center bg-gray-900/90 border border-white/10 rounded-xl overflow-hidden focus-within:border-emerald-500/50 transition-all">
                                                <span className="px-3 py-2.5 bg-gray-800/80 border-r border-white/10 text-xs font-mono text-gray-400 shrink-0">
                                                    /blog/
                                                </span>
                                                <input
                                                    type="text"
                                                    value={form.slug}
                                                    placeholder="how-i-built-jwt-auth"
                                                    onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
                                                    className="flex-1 bg-transparent px-3 py-2.5 text-white text-sm placeholder-gray-600 focus:outline-none font-mono"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className={labelCls}>Short Excerpt</label>
                                            <textarea
                                                rows={2}
                                                value={form.excerpt}
                                                placeholder="2-3 line summary shown on blog cards and SEO description..."
                                                onChange={e => setForm(f => ({ ...f, excerpt: e.target.value }))}
                                                className={`${inputCls} resize-none`}
                                            />
                                        </div>

                                        <div>
                                            <div className="flex items-center justify-between mb-1.5">
                                                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Content (Markdown) *</label>
                                                <span className="text-xs text-gray-500">
                                                    {form.content.trim().split(/\s+/).filter(Boolean).length} words
                                                </span>
                                            </div>
                                            <textarea
                                                required
                                                rows={12}
                                                value={form.content}
                                                placeholder={"## Introduction\nWrite your article here...\n\n```js\nconsole.log('Hello World');\n```"}
                                                onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                                                className={`${inputCls} font-mono text-xs leading-relaxed`}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Right (5 cols) */}
                                <div className="lg:col-span-5 space-y-5">
                                    {/* Status & Metadata */}
                                    <div className={sectionCls}>
                                        <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                                            <MdCategory className="text-emerald-400" size={18} />
                                            <h4 className="text-sm font-semibold text-white">Publishing &amp; Metadata</h4>
                                        </div>

                                        <div className="flex items-center justify-between bg-gray-900/80 border border-white/10 rounded-xl p-3.5">
                                            <div>
                                                <p className="text-sm font-medium text-white">Publish Immediately</p>
                                                <p className="text-xs text-gray-500">Off = save as private draft</p>
                                            </div>
                                            <button
                                                type="button"
                                                role="switch"
                                                aria-checked={form.published}
                                                onClick={() => setForm(f => ({ ...f, published: !f.published }))}
                                                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                                                    form.published ? 'bg-emerald-500' : 'bg-gray-700'
                                                }`}
                                            >
                                                <span
                                                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                                                        form.published ? 'translate-x-5' : 'translate-x-0'
                                                    }`}
                                                />
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div>
                                                <label className={labelCls}>Publish Date</label>
                                                <input
                                                    type="date"
                                                    value={form.publishedAt}
                                                    onChange={e => setForm(f => ({ ...f, publishedAt: e.target.value }))}
                                                    className={`${inputCls} px-3 [color-scheme:dark]`}
                                                />
                                            </div>
                                            <div>
                                                <label className={labelCls}>Category</label>
                                                <select
                                                    value={form.category}
                                                    onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                                                    className={inputCls}
                                                >
                                                    {CATEGORIES.map(c => (
                                                        <option key={c} value={c} className="bg-gray-900 text-white">{c}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        <div>
                                            <label className={labelCls}>
                                                Read Time <span className="normal-case text-gray-500 font-normal">(auto if empty)</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={form.readTime}
                                                placeholder="e.g. 5 min read"
                                                onChange={e => setForm(f => ({ ...f, readTime: e.target.value }))}
                                                className={inputCls}
                                            />
                                        </div>

                                        <div>
                                            <label className={labelCls}>
                                                <span className="inline-flex items-center gap-1"><MdLabel size={13} /> Tags</span>{' '}
                                                <span className="normal-case text-gray-500 font-normal">(comma separated)</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={form.tags}
                                                placeholder="React, Express, JWT"
                                                onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
                                                className={inputCls}
                                            />
                                            {parsedTags.length > 0 && (
                                                <div className="flex flex-wrap gap-1.5 mt-2">
                                                    {parsedTags.map((t, idx) => (
                                                        <span key={idx} className="text-[11px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 px-2 py-0.5 rounded-md">
                                                            #{t}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Cover Image */}
                                    <div className={sectionCls}>
                                        <div className="flex items-center justify-between pb-3 border-b border-white/10">
                                            <div className="flex items-center gap-2">
                                                <MdImage className="text-emerald-400" size={18} />
                                                <h4 className="text-sm font-semibold text-white">Cover Image</h4>
                                            </div>
                                            {uploading && (
                                                <span className="text-xs text-emerald-400 animate-pulse font-medium">Uploading...</span>
                                            )}
                                        </div>

                                        <div className="relative rounded-xl overflow-hidden bg-gray-900 border border-white/10 aspect-video flex items-center justify-center">
                                            {form.coverImage ? (
                                                <>
                                                    <img src={form.coverImage} alt="Cover preview" className="w-full h-full object-cover" />
                                                    <button
                                                        type="button"
                                                        onClick={() => setForm(f => ({ ...f, coverImage: '' }))}
                                                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 hover:bg-red-500 text-white transition-colors cursor-pointer"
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
                                            <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" disabled={uploading} />
                                        </label>

                                        <input
                                            type="text"
                                            value={form.coverImage}
                                            onChange={e => setForm(f => ({ ...f, coverImage: e.target.value }))}
                                            placeholder="Or paste cover image URL..."
                                            className={`${inputCls} text-xs`}
                                        />
                                    </div>
                                </div>
                            </div>
                        </form>

                        {/* Footer */}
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
                                    form="blog-modal-form"
                                    disabled={saving || uploading}
                                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-white font-semibold text-sm shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
                                >
                                    <MdSave size={17} />
                                    {saving ? 'Saving...' : editId ? 'Save Changes' : 'Publish Post'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminBlogs;
