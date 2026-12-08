import { useState, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, BookOpen, Clock } from "lucide-react";
import { BLOGS, BLOG_CATEGORIES, fetchBlogs } from "../../data/blogsData";
import { SearchBar } from "../../components/ui/SearchBar";
import { FilterTabs } from "../../components/ui/FilterTabs";
import { Pagination } from "../../components/ui/Pagination";
import { BlogCard } from "./components/BlogCard";
import usePageMeta from "../../hooks/usePageMeta";

const PER_PAGE = 9;

export default function Blogs() {
  usePageMeta({
    title: "Blogs & Spatial Dispatches",
    description:
      "Technical tutorials, WebXR & Unity devlogs, event recaps, and AR/VR career roadmaps from RealXR Lab at IES IPS Academy, Indore.",
    canonical: "https://realxr.in/blogs",
  });

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const headerRef = useRef(null);

  const featuredBlog = useMemo(
    () => BLOGS.find((b) => b.featured) || BLOGS[0],
    []
  );

  const { data: blogs, total, totalPages } = useMemo(
    () => fetchBlogs({ query, category, page, perPage: PER_PAGE }),
    [query, category, page]
  );

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setPage(1);
  };

  const handleQueryChange = (val) => {
    setQuery(val);
    setPage(1);
  };

  useGSAP(
    () => {
      const items = headerRef.current?.querySelectorAll("[data-reveal]");
      if (items?.length) {
        gsap.fromTo(
          items,
          { y: 34, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85, stagger: 0.09, ease: "expo.out" }
        );
      }
    },
    { scope: headerRef }
  );

  const showSpotlight = !query.trim() && category === "all" && page === 1 && featuredBlog;

  return (
    <div className="min-h-screen pt-10 text-[#15141a] relative overflow-hidden">
      <div className="pointer-events-none absolute top-0 right-0 w-[65vw] h-[45rem] bg-[radial-gradient(ellipse,rgba(0,191,174,0.14),transparent_65%)]" />
      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-7 lg:px-12 pb-24">
        {/* Header */}
        <header
          ref={headerRef}
          className="pt-16 sm:pt-24 pb-11 border-b border-[#15141a]/10 grid lg:grid-cols-[minmax(0,1fr)_320px] gap-8"
        >
          <div className="min-w-0">
            <p
              data-reveal
              className="flex items-center gap-3 mb-5 text-[.68rem] uppercase tracking-[.24em] font-semibold text-[#008f82]"
            >
              <span className="w-8 h-px bg-current" />
              Editorial / 04
            </p>
            <h1
              data-reveal
              className="font-['Syne'] font-extrabold text-[clamp(2.15rem,6.2vw,5.75rem)] tracking-[-.05em] leading-[.88] break-words"
            >
              SPATIAL
              <br />
              <span className="text-[#ff3d8f]">DISPATCHES.</span>
            </h1>
          </div>
          <div
            data-reveal
            className="lg:self-end lg:border-l lg:border-[#15141a]/10 lg:pl-6 text-[#15141a]/65 leading-relaxed font-['Space_Grotesk']"
          >
            Engineering devlogs, WebXR & Unity tutorials, and campus stories
            from RealXR at Institute of Engineering and Science, IPS Academy,
            Indore.
            <span className="block mt-5 font-mono text-[.66rem] tracking-[.14em] text-[#15141a]/45">
              {BLOGS.length} PUBLISHED ARTICLES · UPDATED 2026
            </span>
          </div>
        </header>

        {/* Featured Spotlight */}
        {showSpotlight && (
          <section className="py-10 border-b border-[#15141a]/10">
            <Link
              to={`/blogs/${featuredBlog.slug}`}
              className="group block rounded-3xl p-7 sm:p-10 bg-white/80 backdrop-blur-md border border-[#15141a]/10 shadow-[0_12px_40px_rgba(0,0,0,0.06)] hover:border-[#00bfae]/45 transition-all duration-300"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-widest bg-[#15141a] text-white">
                    Featured Dispatch
                  </span>
                  <div className="flex items-center gap-2 text-xs font-mono text-[#15141a]/50">
                    <span>{featuredBlog.date}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {featuredBlog.readTime}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(featuredBlog.tags || []).slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-md text-xs font-mono bg-[#15141a]/5 text-[#15141a]/75"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <h2 className="font-['Syne'] font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#15141a] tracking-tight leading-tight mb-4 group-hover:text-[#008f82] transition-colors max-w-4xl">
                {featuredBlog.title}
              </h2>
              <p className="font-['Space_Grotesk'] text-base text-[#15141a]/70 leading-relaxed mb-6 max-w-3xl">
                {featuredBlog.excerpt}
              </p>

              <div className="flex items-center justify-between pt-4 border-t border-[#15141a]/10">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-full bg-[#15141a] text-white text-xs font-mono font-bold flex items-center justify-center">
                    {featuredBlog.author?.avatar || "RX"}
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-[#15141a]">
                      {featuredBlog.author?.name}
                    </div>
                    <div className="text-xs text-[#15141a]/50">
                      {featuredBlog.author?.role}
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider font-bold text-[#008f82] group-hover:text-[#ff3d8f] transition-colors">
                  Read Article
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </Link>
          </section>
        )}

        {/* Filter & Search Bar */}
        <section className="py-7 border-b border-[#15141a]/10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <FilterTabs
            options={BLOG_CATEGORIES}
            active={category}
            onSelect={handleCategoryChange}
            accentColor="cyan"
          />
          <div className="flex items-center gap-4 w-full lg:w-auto">
            <SearchBar
              value={query}
              onChange={handleQueryChange}
              placeholder="Search articles, keywords, authors..."
            />
          </div>
        </section>

        {/* Results Count */}
        <div className="pt-6 pb-4 flex items-center justify-between text-xs font-mono text-[#15141a]/50">
          <span className="inline-flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5 text-[#008f82]" />
            Showing {blogs.length} of {total} articles
          </span>
        </div>

        {/* Articles Grid */}
        {blogs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog) => (
              <BlogCard key={blog.slug} blog={blog} />
            ))}
          </div>
        ) : (
          <div className="my-12 p-12 rounded-2xl text-center bg-white/70 backdrop-blur-md border border-[#15141a]/10">
            <p className="font-['Syne'] font-bold text-xl text-[#15141a] mb-2">
              No matching articles found
            </p>
            <p className="font-['Space_Grotesk'] text-sm text-[#15141a]/60 mb-5">
              Try clearing your search term or switching blog categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("all");
                setPage(1);
              }}
              className="px-5 py-2 rounded-xl bg-[#15141a] text-white text-xs font-mono uppercase tracking-wider cursor-pointer hover:bg-[#008f82] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}

        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>
    </div>
  );
}
