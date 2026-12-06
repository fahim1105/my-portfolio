import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { FiSearch, FiX, FiClock, FiEye, FiArrowRight, FiCalendar } from 'react-icons/fi';
import { ProjectCardSkeleton } from '../../Components/Skeleton/Skeleton';
import PageSeo from '../../Components/PageSeo/PageSeo';

const API = import.meta.env.VITE_API_URL;

const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

const Blogs = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    useEffect(() => {
        fetch(`${API}/blogs`)
            .then(r => r.json())
            .then(data => setBlogs(Array.isArray(data) ? data : []))
            .catch(() => setBlogs([]))
            .finally(() => setLoading(false));
    }, []);

    const categories = ['All', ...Array.from(new Set(blogs.map(b => b.category).filter(Boolean)))];

    const filteredBlogs = blogs.filter(blog => {
        const matchesCat = selectedCategory === 'All' || blog.category === selectedCategory;
        const q = search.toLowerCase();
        const matchesSearch = !q ||
            blog.title?.toLowerCase().includes(q) ||
            blog.excerpt?.toLowerCase().includes(q) ||
            blog.category?.toLowerCase().includes(q) ||
            (blog.tags || []).some(t => t.toLowerCase().includes(q));
        return matchesCat && matchesSearch;
    });

    if (loading) return (
        <section className="min-h-screen bg-base-100 pt-10">
            <div className="mb-12 max-w-7xl mx-auto">
                <div className="h-10 w-32 bg-base-200/60 rounded-lg animate-pulse" />
                <div className="w-16 h-1.5 bg-base-200/60 mt-2 rounded-full animate-pulse" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-7xl mx-auto">
                {[...Array(4)].map((_, i) => <ProjectCardSkeleton key={i} />)}
            </div>
        </section>
    );

    return (
        <section id="blogs" className="min-h-screen bg-base-100 pt-10">
            <PageSeo
                slug="blogs"
                defaultTitle="Blogs | Asif Al Fattha Fahim"
                defaultDescription="Read technical articles, MERN stack tutorials, project case studies, and developer notes by Asif Al Fattha Fahim."
            />

            <div className="mb-10 max-w-7xl mx-auto">
                <h2 className="text-4xl font-extrabold tracking-tight">
                    <span className="text-primary italic mr-1">B</span>logs
                </h2>
                <div className="w-16 h-1.5 bg-primary mt-2 rounded-full" />
                <p className="text-sm text-base-content/60 mt-3">
                    Articles, tutorials &amp; technical notes on full-stack development.
                </p>
            </div>

            {blogs.length === 0 ? (
                <div className="text-center py-20 space-y-2">
                    <p className="text-base-content/60 text-lg font-medium">No articles published yet.</p>
                    <p className="text-base-content/40 text-sm">Check back soon for new posts.</p>
                </div>
            ) : (
                <div className="max-w-7xl mx-auto space-y-6">
                    {/* Search */}
                    <div className="relative">
                        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/50" size={18} />
                        <input
                            type="text"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search articles by title, tag, or topic..."
                            className="input input-bordered w-full bg-base-200/50 pl-11 pr-10 rounded-2xl focus:border-primary transition-all"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content p-1 cursor-pointer"
                                aria-label="Clear search"
                            >
                                <FiX size={16} />
                            </button>
                        )}
                    </div>

                    {/* Category Filter Pills */}
                    {categories.length > 1 && (
                        <div className="flex flex-wrap gap-2">
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                                        selectedCategory === cat
                                            ? 'bg-primary text-white border-primary'
                                            : 'bg-base-200/50 text-base-content/70 border-base-300 hover:border-primary/40 hover:text-base-content'
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Blog Grid */}
                    {filteredBlogs.length === 0 ? (
                        <div className="text-center py-16 space-y-3">
                            <p className="text-base-content/60">No articles match your search.</p>
                            <button
                                type="button"
                                onClick={() => { setSearch(''); setSelectedCategory('All'); }}
                                className="btn btn-sm btn-outline btn-primary rounded-full"
                            >
                                Reset Filters
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                            {filteredBlogs.map((blog) => (
                                <Link
                                    key={blog._id}
                                    to={`/blog/${blog.slug || blog._id}`}
                                    className="group bg-base-200/50 border border-base-300 rounded-[2rem] p-5 shadow-xl hover:border-primary/40 hover:-translate-y-1.5 transition-all duration-200 flex flex-col"
                                >
                                    {/* Cover */}
                                    {blog.coverImage && (
                                        <div className="relative overflow-hidden rounded-[1.5rem] mb-5 aspect-video bg-base-300">
                                            <img
                                                src={blog.coverImage}
                                                alt={blog.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                            {blog.category && (
                                                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/70 backdrop-blur-sm text-primary text-[11px] font-bold uppercase tracking-wider border border-primary/30">
                                                    {blog.category}
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    <div className="px-1 flex flex-col flex-grow">
                                        {!blog.coverImage && blog.category && (
                                            <span className="self-start mb-3 px-3 py-1 rounded-full bg-primary/10 text-primary text-[11px] font-bold uppercase tracking-wider border border-primary/20">
                                                {blog.category}
                                            </span>
                                        )}

                                        {/* Meta row */}
                                        <div className="flex flex-wrap items-center gap-4 text-xs text-base-content/55 mb-3">
                                            <span className="inline-flex items-center gap-1">
                                                <FiCalendar size={13} className="text-primary" />
                                                {formatDate(blog.createdAt)}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <FiClock size={13} className="text-primary" />
                                                {blog.readTime || '3 min read'}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <FiEye size={13} className="text-primary" />
                                                {blog.views || 0}
                                            </span>
                                        </div>

                                        <h3 className="text-xl font-bold mb-2.5 group-hover:text-primary transition-colors line-clamp-2">
                                            {blog.title}
                                        </h3>

                                        <p className="text-sm text-base-content/70 line-clamp-3 mb-5 leading-relaxed">
                                            {blog.excerpt || blog.content?.slice(0, 140)}
                                        </p>

                                        {/* Tags & Read More */}
                                        <div className="mt-auto pt-4 border-t border-base-300 flex items-center justify-between gap-3">
                                            <div className="flex flex-wrap gap-1.5">
                                                {(blog.tags || []).slice(0, 3).map(tag => (
                                                    <span
                                                        key={tag}
                                                        className="px-2.5 py-0.5 bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold uppercase rounded-full"
                                                    >
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                            <span className="inline-flex items-center gap-1 text-xs font-bold text-primary shrink-0 group-hover:translate-x-1 transition-transform">
                                                Read <FiArrowRight size={14} />
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </section>
    );
};

export default Blogs;
