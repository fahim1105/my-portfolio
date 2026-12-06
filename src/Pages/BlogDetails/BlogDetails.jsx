import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { FiArrowLeft, FiCalendar, FiClock, FiEye, FiShare2, FiCopy, FiCheck } from 'react-icons/fi';
import PageSeo from '../../Components/PageSeo/PageSeo';
import { useToast } from '../../Context/ToastContext';

const API = import.meta.env.VITE_API_URL;

const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
};

// Lightweight inline formatting (**bold**, *italic*, `code`, [link](url))
const renderInline = (text) => {
    const tokens = [];
    const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
    let lastIndex = 0;
    let match;
    let key = 0;

    while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIndex) {
            tokens.push(text.slice(lastIndex, match.index));
        }
        const token = match[0];
        if (token.startsWith('**') && token.endsWith('**')) {
            tokens.push(<strong key={key++} className="font-bold text-base-content">{renderInline(token.slice(2, -2))}</strong>);
        } else if (token.startsWith('*') && token.endsWith('*')) {
            tokens.push(<em key={key++} className="italic">{renderInline(token.slice(1, -1))}</em>);
        } else if (token.startsWith('`') && token.endsWith('`')) {
            tokens.push(
                <code key={key++} className="px-1.5 py-0.5 rounded-md bg-base-200 border border-base-300 text-primary font-mono text-[0.85em]">
                    {token.slice(1, -1)}
                </code>
            );
        } else if (token.startsWith('[')) {
            const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
            if (linkMatch) {
                tokens.push(
                    <a
                        key={key++}
                        href={linkMatch[2]}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary underline underline-offset-4 hover:opacity-80"
                    >
                        {linkMatch[1]}
                    </a>
                );
            } else {
                tokens.push(token);
            }
        }
        lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
        tokens.push(text.slice(lastIndex));
    }
    return tokens;
};

const CodeBlock = ({ code, lang }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    };

    return (
        <div className="my-6 rounded-2xl overflow-hidden border border-base-300 bg-base-200/80">
            <div className="flex items-center justify-between px-4 py-2 bg-base-300/60 border-b border-base-300 text-xs text-base-content/60 font-mono">
                <span>{lang || 'code'}</span>
                <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer"
                >
                    {copied ? <><FiCheck size={13} className="text-primary" /> Copied</> : <><FiCopy size={13} /> Copy</>}
                </button>
            </div>
            <pre className="p-4 overflow-x-auto text-sm font-mono leading-relaxed text-base-content/90">
                <code>{code}</code>
            </pre>
        </div>
    );
};

// Clean Markdown block renderer
const MarkdownContent = ({ content = '' }) => {
    const blocks = [];
    const lines = content.replace(/\r\n/g, '\n').split('\n');
    let i = 0;

    while (i < lines.length) {
        const line = lines[i];

        // Fenced code block
        if (line.trim().startsWith('```')) {
            const lang = line.trim().slice(3).trim();
            const codeLines = [];
            i++;
            while (i < lines.length && !lines[i].trim().startsWith('```')) {
                codeLines.push(lines[i]);
                i++;
            }
            blocks.push({ type: 'code', lang, text: codeLines.join('\n') });
            i++;
            continue;
        }

        // Headings (H1-H6)
        const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
        if (headingMatch) {
            blocks.push({ type: `h${headingMatch[1].length}`, text: headingMatch[2] });
            i++;
            continue;
        }

        // Blockquote
        if (line.trim().startsWith('> ')) {
            const quoteLines = [];
            while (i < lines.length && lines[i].trim().startsWith('> ')) {
                quoteLines.push(lines[i].trim().slice(2));
                i++;
            }
            blocks.push({ type: 'quote', text: quoteLines.join(' ') });
            continue;
        }

        // Unordered list
        if (/^[-*•]\s+/.test(line.trim())) {
            const items = [];
            while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
                items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
                i++;
            }
            blocks.push({ type: 'ul', items });
            continue;
        }

        // Ordered list
        if (/^\d+\.\s+/.test(line.trim())) {
            const items = [];
            while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
                items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
                i++;
            }
            blocks.push({ type: 'ol', items });
            continue;
        }

        // Empty line
        if (!line.trim()) {
            i++;
            continue;
        }

        // Paragraph
        const paraLines = [];
        while (
            i < lines.length &&
            lines[i].trim() &&
            !lines[i].trim().startsWith('```') &&
            !/^#{1,6}\s+/.test(lines[i]) &&
            !lines[i].trim().startsWith('> ') &&
            !/^[-*•]\s+/.test(lines[i].trim()) &&
            !/^\d+\.\s+/.test(lines[i].trim())
        ) {
            paraLines.push(lines[i]);
            i++;
        }
        if (paraLines.length === 0 && i < lines.length) {
            paraLines.push(lines[i]);
            i++;
        }
        blocks.push({ type: 'p', text: paraLines.join(' ') });
    }

    return (
        <div className="space-y-4">
            {blocks.map((block, idx) => {
                switch (block.type) {
                    case 'h1':
                        return <h1 key={idx} className="text-3xl font-extrabold text-base-content mt-8 mb-3">{renderInline(block.text)}</h1>;
                    case 'h2':
                        return <h2 key={idx} className="text-2xl font-bold text-base-content mt-8 mb-3">{renderInline(block.text)}</h2>;
                    case 'h3':
                        return <h3 key={idx} className="text-xl font-bold text-base-content mt-6 mb-2">{renderInline(block.text)}</h3>;
                    case 'h4':
                        return <h4 key={idx} className="text-lg font-bold text-base-content mt-5 mb-2">{renderInline(block.text)}</h4>;
                    case 'h5':
                    case 'h6':
                        return <h5 key={idx} className="text-base font-bold text-base-content mt-4 mb-1.5">{renderInline(block.text)}</h5>;
                    case 'quote':
                        return (
                            <blockquote key={idx} className="border-l-4 border-primary pl-4 py-1 italic text-base-content/75 bg-base-200/40 rounded-r-xl pr-4">
                                {renderInline(block.text)}
                            </blockquote>
                        );
                    case 'ul':
                        return (
                            <ul key={idx} className="list-disc pl-6 space-y-2 text-base-content/80 leading-relaxed">
                                {block.items.map((item, k) => <li key={k}>{renderInline(item)}</li>)}
                            </ul>
                        );
                    case 'ol':
                        return (
                            <ol key={idx} className="list-decimal pl-6 space-y-2 text-base-content/80 leading-relaxed">
                                {block.items.map((item, k) => <li key={k}>{renderInline(item)}</li>)}
                            </ol>
                        );
                    case 'code':
                        return <CodeBlock key={idx} code={block.text} lang={block.lang} />;
                    default:
                        return <p key={idx} className="text-base-content/80 leading-relaxed text-base md:text-[17px]">{renderInline(block.text)}</p>;
                }
            })}
        </div>
    );
};

const BlogDetails = () => {
    const { id } = useParams();
    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);
    const { showSuccess } = useToast();

    useEffect(() => {
        setLoading(true);
        fetch(`${API}/blogs/${id}`)
            .then(r => {
                if (!r.ok) throw new Error('Not found');
                return r.json();
            })
            .then(data => {
                if (data._id) {
                    setBlog(data);
                    fetch(`${API}/analytics/track`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ page: `Blog: ${data.title}` }),
                    }).catch(() => { });
                } else {
                    setBlog(null);
                }
            })
            .catch(() => setBlog(null))
            .finally(() => setLoading(false));
    }, [id]);

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href);
        showSuccess('Article link copied to clipboard');
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <span className="loading loading-spinner loading-lg text-primary" />
        </div>
    );

    if (!blog) return (
        <div className="min-h-screen flex flex-col items-center justify-center space-y-4">
            <h1 className="text-3xl font-bold">Article Not Found</h1>
            <Link to="/blogs" className="btn btn-primary">Back to Blogs</Link>
        </div>
    );

    return (
        <article className="min-h-screen bg-base-100 py-8">
            <PageSeo
                slug="blog-details"
                defaultTitle={`${blog.title} | Asif Al Fattha Fahim`}
                defaultDescription={blog.excerpt || blog.content?.slice(0, 155)}
                defaultOgImage={blog.coverImage}
            />

            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between gap-4 mb-8">
                    <Link to="/blogs" className="btn btn-ghost group hover:bg-primary/10">
                        <FiArrowLeft className="group-hover:-translate-x-1 transition-transform mr-2" />
                        Back to Blogs
                    </Link>

                    <button
                        type="button"
                        onClick={handleShare}
                        className="btn btn-sm btn-outline border-base-300 hover:border-primary hover:bg-primary/10 hover:text-primary rounded-full gap-2"
                    >
                        <FiShare2 size={14} /> Share
                    </button>
                </div>

                {/* Header */}
                <header className="space-y-5 mb-8">
                    {blog.category && (
                        <span className="inline-block px-3.5 py-1 bg-primary/10 border border-primary/25 text-primary text-xs font-bold uppercase rounded-full tracking-wider">
                            {blog.category}
                        </span>
                    )}

                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                        {blog.title}
                    </h1>

                    {blog.excerpt && (
                        <p className="text-base sm:text-lg text-base-content/70 leading-relaxed">
                            {blog.excerpt}
                        </p>
                    )}

                    <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm text-base-content/60 pt-2">
                        <span className="inline-flex items-center gap-1.5">
                            <FiCalendar className="text-primary" />
                            {formatDate(blog.publishedAt || blog.createdAt)}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <FiClock className="text-primary" />
                            {blog.readTime || '3 min read'}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <FiEye className="text-primary" />
                            {blog.views || 0} views
                        </span>
                    </div>
                </header>

                {/* Cover Image */}
                {blog.coverImage && (
                    <div className="rounded-[2rem] overflow-hidden border border-base-300 shadow-2xl mb-10 aspect-video bg-base-200">
                        <img
                            src={blog.coverImage}
                            alt={blog.title}
                            className="w-full h-full object-cover"
                        />
                    </div>
                )}

                {/* Body */}
                <div className="bg-base-200/30 border border-base-300 rounded-[2rem] p-6 sm:p-10">
                    <MarkdownContent content={blog.content} />
                </div>

                {/* Tags */}
                {blog.tags?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 mt-8 pt-6 border-t border-base-300">
                        <span className="text-xs font-bold uppercase tracking-wider text-base-content/50 mr-2">Tags:</span>
                        {blog.tags.map(tag => (
                            <span
                                key={tag}
                                className="px-3 py-1 bg-primary/10 border border-primary/20 text-primary text-xs font-semibold rounded-full"
                            >
                                #{tag}
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </article>
    );
};

export default BlogDetails;
