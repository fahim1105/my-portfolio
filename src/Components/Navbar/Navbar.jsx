import { useState } from 'react';
import { NavLink } from 'react-router';
import { motion } from 'framer-motion';
import { HiMenuAlt3, HiX, HiUser, HiBriefcase, HiAcademicCap, HiDocumentText } from 'react-icons/hi';
import { MdConnectWithoutContact } from 'react-icons/md';
import { IoShareSocial } from 'react-icons/io5';
import { Typewriter } from 'react-simple-typewriter';
import ThemeToggle from '../ThemeToggle/ThemeToggle';

const Navbar = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const getIcon = (name) => {
        switch (name.toLowerCase()) {
            case 'about': return <HiUser />;
            case 'edu & certificates': return <HiAcademicCap />;
            case 'projects': return <HiBriefcase />;
            case 'blogs': return <HiDocumentText />;
            case 'social': return <IoShareSocial />;
            case 'contact': return <MdConnectWithoutContact />;
            default: return <HiUser />;
        }
    };

    const navLinks = [
        { name: 'About', path: '/' },
        { name: 'Projects', path: '/projects' },
        { name: 'Blogs', path: '/blogs' },
        { name: 'Edu & Certificates', path: '/edu-certificates' },
        { name: 'Social', path: '/social' },
        { name: 'Contact', path: '/contact' },
    ];

    return (
        <div className="sticky top-0 md:top-4 z-50 lg:relative lg:top-0 lg:left-35 flex justify-center">
            <div className="lg:[perspective:2000px] w-full md:max-w-3xl lg:w-fit lg:max-w-none">
                <motion.nav
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                    className="relative w-full lg:w-24 bg-primary-content text-base-content border border-base-300 md:rounded-[30px] lg:rounded-[40px] transition-all duration-300 origin-left lg:px-3 lg:py-10 lg:[transform:rotateY(15deg)]"
                >
                    {/* --- Mobile & Tablet Header --- */}
                    <div className="flex lg:hidden items-center justify-between px-6 py-4 md:px-10 md:py-6">
                        <div className="flex flex-col text-left">
                            <span className="font-bold text-lg md:text-xl leading-tight text-secondary-content">Asif Al Fattha</span>

                            <span className="text-[10px] md:text-xs text-primary font-bold uppercase tracking-widest min-h-[15px]">
                                <Typewriter
                                    words={[
                                        'Junior Web Developer',
                                        'Frontend Developer',
                                        'MERN Stack Developer'
                                    ]}
                                    loop={0}
                                    cursor
                                    cursorStyle='|'
                                    typeSpeed={70}
                                    deleteSpeed={50}
                                    delaySpeed={2000}
                                />
                            </span>
                        </div>
                        <div className="flex items-center gap-4 md:gap-6">
                            <ThemeToggle className="scale-75 md:scale-100" />
                            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="btn btn-ghost btn-circle btn-sm md:btn-md text-2xl md:text-3xl">
                                {isMenuOpen ? <HiX /> : <HiMenuAlt3 />}
                            </button>
                        </div>
                    </div>

                    {/* --- Navigation Links --- */}
                    <div className={`${isMenuOpen ? 'block' : 'hidden'} lg:block`}>
                        <ul className="flex flex-wrap lg:flex-col items-center justify-around lg:justify-center lg:w-full lg:py-6 py-4 md:py-5 gap-3 lg:gap-6 md:gap-4">
                            {navLinks.map((link) => (
                                <li key={link.name}>
                                    <NavLink
                                        to={link.path}
                                        onClick={() => setIsMenuOpen(false)}
                                        className={({ isActive }) =>
                                            `flex flex-col items-center gap-1 cursor-pointer transition-all duration-300 group ${isActive ? 'text-primary scale-110 opacity-100' : 'opacity-80 text-secondary-content hover:opacity-100'
                                            }`
                                        }
                                    >
                                        <span className="text-xl md:text-2xl lg:text-2xl group-hover:scale-110 transition-transform">
                                            {getIcon(link.name)}
                                        </span>
                                        <span className="text-[8px] md:text-[10px] font-bold uppercase tracking-tighter text-center">
                                            {link.name}
                                        </span>
                                    </NavLink>
                                </li>
                            ))}
                        </ul>

                        <div className="hidden lg:flex flex-col items-center gap-6 pb-10">
                            <div className="w-10 h-[1px] bg-base-300 opacity-20"></div>
                            <ThemeToggle />
                        </div>
                    </div>
                </motion.nav>
            </div>
        </div>
    );
};

export default Navbar;