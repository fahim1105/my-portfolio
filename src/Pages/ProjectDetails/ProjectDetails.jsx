import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { FiGithub, FiExternalLink, FiArrowLeft, FiLayers, FiAlertCircle, FiCheckCircle, FiClock, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { AiFillRocket } from 'react-icons/ai';
import PageSeo from '../../Components/PageSeo/PageSeo';

const API = import.meta.env.VITE_API_URL;

const ProjectDetails = () => {
    const { id } = useParams();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeImgIdx, setActiveImgIdx] = useState(0);

    useEffect(() => {
        setActiveImgIdx(0);
        fetch(`${API}/projects/${id}`)
            .then(r => r.json())
            .then(data => {
                if (data._id) {
                    setProject(data);
                    fetch(`${API}/analytics/track`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ page: `Project: ${data.title}` }),
                    }).catch(() => { });
                } else {
                    setProject(null);
                }
            })
            .catch(() => setProject(null))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <span className="loading loading-spinner loading-lg text-primary"></span>
        </div>
    );

    if (!project) return (
        <div className="min-h-screen flex flex-col items-center justify-center space-y-4">
            <h1 className="text-3xl font-bold">Project Not Found</h1>
            <Link to="/projects" className="btn btn-primary">Back to Projects</Link>
        </div>
    );

    return (
        <section className="min-h-screen bg-base-100 py-8">
            {/* Dynamic SEO — uses project's own title, description and image */}
            <PageSeo
                slug="project-details"
                defaultTitle={`${project.title} | Asif Al Fattha Fahim`}
                defaultDescription={project.description}
                defaultOgImage={project.imageURL}
            />
            <div className="max-w-6xl mx-auto">
                <Link to="/projects" className="btn btn-ghost mb-8 group hover:bg-primary/10">
                    <FiArrowLeft className="group-hover:-translate-x-1 transition-transform mr-2" />
                    Back to Projects
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Left — main content */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Image / Multi-Image Gallery */}
                        {(() => {
                            const images = [project.imageURL, ...(project.gallery || [])].filter(Boolean);
                            const currentImg = images[activeImgIdx] || project.imageURL;
                            return (
                                <div className="space-y-3">
                                    <div className="relative rounded-[2.5rem] overflow-hidden shadow-2xl border border-base-300 bg-base-200/40">
                                        <img src={currentImg} alt={project.title} className="w-full h-auto max-h-[520px] object-cover" />
                                        {images.length > 1 && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => setActiveImgIdx(i => (i - 1 + images.length) % images.length)}
                                                    className="absolute left-3 top-1/2 -translate-y-1/2 btn btn-circle btn-sm bg-black/60 hover:bg-black/80 border-white/10 text-white"
                                                    aria-label="Previous image"
                                                >
                                                    <FiChevronLeft size={18} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setActiveImgIdx(i => (i + 1) % images.length)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 btn btn-circle btn-sm bg-black/60 hover:bg-black/80 border-white/10 text-white"
                                                    aria-label="Next image"
                                                >
                                                    <FiChevronRight size={18} />
                                                </button>
                                                <span className="absolute bottom-3 right-4 px-2.5 py-1 rounded-full bg-black/65 text-white text-xs font-semibold">
                                                    {activeImgIdx + 1} / {images.length}
                                                </span>
                                            </>
                                        )}
                                    </div>
                                    {images.length > 1 && (
                                        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                                            {images.map((img, idx) => (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => setActiveImgIdx(idx)}
                                                    className={`shrink-0 w-24 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                                                        activeImgIdx === idx
                                                            ? 'border-primary scale-[1.02]'
                                                            : 'border-base-300 opacity-60 hover:opacity-100'
                                                    }`}
                                                >
                                                    <img src={img} alt={`${project.title}-${idx + 1}`} className="w-full h-full object-cover" />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })()}

                        {/* Title + Description */}
                        <div>
                            <h1 className="text-4xl md:text-5xl font-black mb-4">{project.title}</h1>
                            <p className="text-lg text-base-content/70 leading-relaxed italic border-l-4 border-primary pl-6">
                                {project.description}
                            </p>
                        </div>

                        {/* Key Features */}
                        {project.features?.length > 0 && (
                            <div className="p-6 bg-primary/5 border border-primary/15 rounded-[2rem]">
                                <h3 className="text-sm font-bold uppercase tracking-widest text-primary flex items-center gap-2 mb-4">
                                    <FiCheckCircle /> Key Features
                                </h3>
                                <ul className="space-y-2">
                                    {project.features.map((f, i) => (
                                        <li key={i} className="flex items-start gap-2 text-base-content/80 text-sm leading-relaxed">
                                            <span className="text-primary mt-0.5 shrink-0">✦</span>
                                            {f}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Challenges */}
                        {project.challenges && (
                            <div className="p-6 bg-error/5 border border-error/20 rounded-[2rem]">
                                <h3 className="text-sm font-bold uppercase tracking-widest text-error flex items-center gap-2 mb-4">
                                    <FiAlertCircle /> Challenges Faced
                                </h3>
                                <p className="text-base-content/80 leading-relaxed">{project.challenges}</p>
                            </div>
                        )}

                        {/* Future Plans */}
                        {project.futurePlans && (
                            <div className="p-6 bg-success/5 border border-success/20 rounded-[2rem]">
                                <h3 className="text-sm font-bold uppercase tracking-widest text-success flex items-center gap-2 mb-4">
                                    <AiFillRocket /> Future Improvements
                                </h3>
                                <p className="text-base-content/80 leading-relaxed">{project.futurePlans}</p>
                            </div>
                        )}
                    </div>

                    {/* Right — sidebar */}
                    <div>
                        <div className="bg-base-200/50 backdrop-blur-md p-8 rounded-[2.5rem] border border-base-300 shadow-xl sticky top-24 space-y-8">

                            {/* Duration */}
                            {project.duration && (
                                <div>
                                    <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2 mb-2">
                                        <FiClock className="text-primary" /> Duration
                                    </h3>
                                    <p className="text-base-content/70 text-sm">{project.duration}</p>
                                </div>
                            )}

                            {/* Tech Stack */}
                            <div>
                                <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2 mb-4">
                                    <FiLayers className="text-primary" /> Tech Stack
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {project.techStack.map(tech => (
                                        <span key={tech} className="px-3 py-1.5 bg-base-100 border border-base-300 rounded-xl text-xs font-bold uppercase tracking-tight shadow-sm">
                                            {tech}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Links */}
                            <div className="space-y-3">
                                {project.liveLink && (
                                    <a href={project.liveLink} target="_blank" rel="noreferrer"
                                        className="btn btn-primary w-full rounded-2xl shadow-lg shadow-primary/20 gap-2 font-bold">
                                        <FiExternalLink /> Live Preview
                                    </a>
                                )}
                                {project.githubLink && project.githubLink !== '#' && (
                                    <a href={project.githubLink} target="_blank" rel="noreferrer"
                                        className="btn btn-outline w-full rounded-2xl gap-2 text-primary transition-all">
                                        <FiGithub /> Source Code
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ProjectDetails;
