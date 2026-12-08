import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FaLinkedinIn, FaGithub, FaDownload, FaPhoneAlt, FaFacebook,
    FaFacebookF, FaTwitter, FaInstagram, FaYoutube, FaTelegram,
    FaDiscord, FaDev, FaMedium, FaStackOverflow, FaWhatsapp, FaLink,
    FaEnvelope, FaCopy, FaCheck
} from 'react-icons/fa';
import { GrInstagram } from 'react-icons/gr';
import { Link } from 'react-router';
import { Typewriter } from 'react-simple-typewriter';
import { useToast } from '../../Context/ToastContext';

const API = import.meta.env.VITE_API_URL;

const SOCIAL_ICON_MAP = {
    FaGithub: <FaGithub />,
    FaLinkedinIn: <FaLinkedinIn />,
    FaFacebookF: <FaFacebookF />,
    FaTwitter: <FaTwitter />,
    FaInstagram: <FaInstagram />,
    FaYoutube: <FaYoutube />,
    FaTelegram: <FaTelegram />,
    FaDiscord: <FaDiscord />,
    FaDev: <FaDev />,
    FaMedium: <FaMedium />,
    FaStackOverflow: <FaStackOverflow />,
    FaWhatsapp: <FaWhatsapp />,
};

const DEFAULT_IMAGE = 'https://i.ibb.co.com/99WGTgKm/241d449b744ebd4910d1ecfdbde1a1be.jpg';
const DEFAULT_WORDS = ['Junior Web Developer', 'Frontend Developer', 'MERN Stack Developer'];
const PROFILE_CACHE_KEY = 'hero_profile_cache';
const SOCIALS_CACHE_KEY = 'hero_socials_cache';

const readCache = (key) => {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

const HeroCardSkeleton = () => (
    <div className="h-full w-full lg:[perspective:2000px]">
        <div className="relative bg-[#1e1e1f] rounded-[32px] overflow-hidden shadow-2xl flex flex-col h-full border border-white/5 origin-right lg:[transform:rotateY(15deg)] animate-pulse">
            <div className="w-full h-[420px] md:h-[550px] lg:h-[500px] bg-white/5" />
            <div className="relative -mt-16 pt-20 bg-primary-content text-center px-6 z-10 flex-grow flex flex-col items-center">
                <div className="h-6 w-36 rounded-full bg-white/10 mb-3" />
                <div className="h-8 w-52 rounded-lg bg-white/10 mb-3" />
                <div className="h-4 w-40 rounded-md bg-white/10 mb-6" />
                <div className="flex justify-center gap-5 mb-5">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="w-6 h-6 rounded-full bg-white/10" />
                    ))}
                </div>
                <div className="h-8 w-48 rounded-full bg-white/10 mb-6" />
            </div>
            <div className="mt-auto flex border-t border-white/10 h-16 md:h-20 lg:h-16">
                <div className="flex-1 bg-white/5 border-r border-white/5" />
                <div className="flex-1 bg-white/5" />
            </div>
        </div>
    </div>
);

const HeroCard = ({ cvUrl: cvUrlProp }) => {
    const [profileData, setProfileData] = useState(() => readCache(PROFILE_CACHE_KEY));
    const [socials, setSocials] = useState(() => readCache(SOCIALS_CACHE_KEY) || []);
    const [cvUrl, setCvUrl] = useState(() => cvUrlProp || readCache(PROFILE_CACHE_KEY)?.cvUrl || '');
    const [loading, setLoading] = useState(() => !readCache(PROFILE_CACHE_KEY));
    const [copied, setCopied] = useState(false);
    const { showSuccess } = useToast();

    useEffect(() => {
        Promise.all([
            fetch(`${API}/profile`).then(r => r.json()).catch(() => null),
            fetch(`${API}/socials`).then(r => r.json()).catch(() => null),
        ])
            .then(([d, s]) => {
                if (d && d._id) {
                    setProfileData(d);
                    if (!cvUrlProp && d.cvUrl) setCvUrl(d.cvUrl);
                    try { localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(d)); } catch { /* ignore */ }
                }
                if (Array.isArray(s)) {
                    setSocials(s);
                    try { localStorage.setItem(SOCIALS_CACHE_KEY, JSON.stringify(s)); } catch { /* ignore */ }
                }
            })
            .finally(() => setLoading(false));
    }, [cvUrlProp]);

    if (loading) return <HeroCardSkeleton />;

    const heroName = profileData?.name || 'Asif Al Fattha Fahim';
    const heroImage = profileData?.heroImage || DEFAULT_IMAGE;
    const heroWords = profileData?.typewriterWords?.length > 0
        ? profileData.typewriterWords
        : DEFAULT_WORDS;
    const isAvailable = profileData?.availableForWork ?? true;
    const availabilityText = profileData?.availabilityText || 'Available for Hire';
    const contactEmail = profileData?.email || '';

    const handleCopyEmail = () => {
        if (!contactEmail) return;
        navigator.clipboard.writeText(contactEmail);
        setCopied(true);
        showSuccess('Email copied to clipboard');
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownload = () => {
        if (!cvUrl) return;
        const a = document.createElement('a');
        a.href = cvUrl;
        a.download = `${heroName.replace(/\s+/g, '_')}_CV.pdf`;
        a.target = '_blank';
        a.rel = 'noreferrer';
        a.click();
    };

    return (
        <div className="h-full w-full lg:[perspective:2000px]">
            {/* --- Updated Premium Glitch Styles --- */}
            <style>
                {`
                .premium-glitch {
                    position: relative;
                    overflow: hidden;
                    background: black;
                }
                
                .glitch-layer {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: url("${heroImage}");
                    background-size: cover;
                    background-position: center;
                    z-index: 1;
                    opacity: 0;
                }

                /* Main Image */
                .main-img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    transition: filter 0.8s ease;
                    filter: grayscale(0%);
                }

                .main-img {
                    animation: main-blink 3s infinite;
                }

                .glitch-layer:nth-child(1) {
                    animation: glitch-slice-1 6s infinite;
                    filter: grayscale(100%) contrast(110%);
                }

                .glitch-layer:nth-child(2) {
                    animation: glitch-slice-2 6s infinite;
                    filter: grayscale(100%) brightness(130%);
                }

                @keyframes main-blink {
                    0%, 75%, 100% { filter: grayscale(0%); opacity: 1; transform: scale(1); }
                    80%, 95% { filter: grayscale(100%); opacity: 0.9; transform: scale(1.01); }
                }

                @keyframes glitch-slice-1 {
                    0%, 79%, 96%, 100% { opacity: 0; transform: translateX(0); clip-path: inset(0 0 0 0); }
                    82% { opacity: 1; transform: translateX(-12px); clip-path: inset(15% 0 65% 0); }
                    85% { opacity: 1; transform: translateX(8px); clip-path: inset(45% 0 35% 0); }
                }

                @keyframes glitch-slice-2 {
                    0%, 81%, 94%, 100% { opacity: 0; transform: translateX(0); clip-path: inset(0 0 0 0); }
                    84% { opacity: 1; transform: translateX(12px); clip-path: inset(5% 0 85% 0); }
                    88% { opacity: 1; transform: translateX(-10px); clip-path: inset(70% 0 10% 0); }
                }
                `}
            </style>

            {/* Use CSS for responsive rotateY instead of JS resize listener */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ rotateY: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                style={{ willChange: 'transform' }}
                className="relative bg-[#1e1e1f] text-white rounded-[32px] overflow-hidden shadow-2xl flex flex-col h-full border border-white/5 origin-right lg:[transform:rotateY(15deg)]"
            >

                {/* --- Top Image Section --- */}
                <div className="premium-glitch w-full overflow-hidden transition-all duration-500 h-[420px] md:h-[550px] lg:h-[500px]">
                    {/* Glitch Layers */}
                    <div className="glitch-layer"></div>
                    <div className="glitch-layer"></div>

                    {/* Main Image */}
                    <img
                        src={heroImage}
                        alt={heroName}
                        className="main-img"
                    />

                    <div className="absolute bottom-0 left-0 w-full h-1/3 bg-gradient-to-t from-primary-content to-transparent z-10"></div>
                </div>

                {/* --- Content Area --- */}
                <div className="relative -mt-16 pt-20 bg-primary-content text-center px-6 z-10 flex-grow">
                    {isAvailable && (
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px] font-bold uppercase tracking-widest mb-3">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
                            </span>
                            {availabilityText}
                        </div>
                    )}

                    <h1 className="text-2xl md:text-3xl lg:text-3xl font-bold tracking-tight text-secondary-content mb-2">
                        {heroName}
                    </h1>

                    <div className="flex justify-center items-center mb-5 lg:mb-6 h-6 text-primary font-mono text-xs md:text-sm lg:text-sm tracking-[3px] uppercase font-bold">
                        <Typewriter
                            key={heroWords.join(',')}
                            words={heroWords}
                            loop={0}
                            cursor
                            cursorStyle='_'
                            typeSpeed={80}
                            deleteSpeed={50}
                            delaySpeed={1500}
                        />
                    </div>

                    {/* Social Icons */}
                    <div className="flex justify-center gap-5 text-secondary-content text-lg md:text-xl mb-5">
                        {socials.length > 0 ? socials.map(s => (
                            <a key={s._id} href={s.url} target="_blank" rel="noreferrer" className="hover:text-green-500 transition-colors duration-300" title={s.platform}>
                                {SOCIAL_ICON_MAP[s.icon] || <FaLink />}
                            </a>
                        )) : (
                            <>
                                <a href="https://www.linkedin.com/in/aaff115/" target="_blank" rel="noreferrer" className="hover:text-green-500 transition-colors duration-300"><FaLinkedinIn /></a>
                                <a href="https://github.com/fahim1105" target="_blank" rel="noreferrer" className="hover:text-green-500 transition-colors duration-300"><FaGithub /></a>
                                <a href="https://www.instagram.com/aaff.115" target="_blank" rel="noreferrer" className="hover:text-green-500 transition-colors duration-300"><GrInstagram /></a>
                                <a href="https://www.facebook.com/aaff.115" target="_blank" rel="noreferrer" className="hover:text-green-500 transition-colors duration-300"><FaFacebook /></a>
                            </>
                        )}
                    </div>

                    {/* Copy Email Button */}
                    {contactEmail && (
                        <div className="mb-6">
                            <button
                                type="button"
                                onClick={handleCopyEmail}
                                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-secondary-content/80 hover:text-primary transition-all"
                                title="Copy email address"
                            >
                                <FaEnvelope className="text-primary" size={12} />
                                <span className="truncate max-w-[190px]">{contactEmail}</span>
                                {copied ? <FaCheck className="text-emerald-400" size={11} /> : <FaCopy className="opacity-60" size={11} />}
                            </button>
                        </div>
                    )}
                </div>

                {/* --- Bottom Buttons --- */}
                <div className="mt-auto flex border-t border-secondary-content/50 h-16 md:h-20 lg:h-16">
                    <button
                        onClick={handleDownload}
                        disabled={!cvUrl}
                        className="flex-1 bg-primary-content text-secondary-content flex items-center justify-center gap-2 text-[10px] md:text-xs lg:text-[10px] font-bold uppercase tracking-[2px] hover:text-green-500 transition-all border-r border-white/5 group disabled:opacity-40 disabled:cursor-not-allowed">
                        Download Resume
                        <FaDownload className="text-xs group-hover:animate-bounce" />
                    </button>
                    <Link to="/contact" className="flex-1 bg-primary-content text-secondary-content flex items-center justify-center gap-2 text-[10px] md:text-xs lg:text-[10px] font-bold uppercase tracking-[2px] hover:text-green-500 transition-all">
                        Contact Me
                        <FaPhoneAlt className="text-xs" />
                    </Link>
                </div>

                <div className="absolute top-0 left-0 w-[1px] h-full bg-white/5 hidden lg:block"></div>
            </motion.div>
        </div>
    );
};

export default HeroCard;
