import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Clock, Layers } from "lucide-react";
import {
  extractHeadings,
  fetchBlogBySlug,
  getRelatedBlogs,
} from "../../data/blogsData";
import { PROJECTS } from "../../data/projectData";
import { EVENTS } from "../../data/eventsData";
import { MarkdownRenderer } from "./components/MarkdownRenderer";
import { BlogCard } from "./components/BlogCard";
import usePageMeta from "../../hooks/usePageMeta";

export default function BlogDetail() {
  const { slug } = useParams();
  const blog = useMemo(() => fetchBlogBySlug(slug), [slug]);
  const [readProgress, setReadProgress] = useState(0);

  const headings = useMemo(
    () => (blog ? extractHeadings(blog.content) : []),
    [blog]
  );

  const relatedBlogs = useMemo(
    () => (blog ? getRelatedBlogs(blog, 3) : []),
    [blog]
  );

  const relatedProject = useMemo(
    () =>
      blog?.relatedProjectId
        ? PROJECTS.find((p) => p.id === blog.relatedProjectId)
        : null,
    [blog]
  );

  const relatedEvent = useMemo(
    () =>
      blog?.relatedEventSlug
        ? EVENTS.find((e) => e.slug === blog.relatedEventSlug)
        : null,
    [blog]
  );

  usePageMeta({
    title: blog ? blog.title : "Article Not Found",
    description:
      blog?.metaDescription ||
      "Read technical tutorials and devlogs from RealXR Spatial Computing Lab.",
    canonical: blog
      ? `https://realxr.in/blogs/${blog.slug}`
      : "https://realxr.in/blogs",
  });

  // Inject BlogPosting JSON-LD structured data for search engines
  useEffect(() => {
    if (!blog) return undefined;
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "blog-jsonld";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: blog.title,
      description: blog.metaDescription,
      datePublished: blog.date,
      dateModified: blog.updatedAt || blog.date,
      keywords: (blog.keywords?.length ? blog.keywords : blog.tags).join(", "),
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": `https://realxr.in/blogs/${blog.slug}`,
      },
      author: {
        "@type": "Person",
        name: blog.author?.name || "RealXR Lab",
      },
      publisher: {
        "@type": "EducationalOrganization",
        name: "RealXR Spatial Computing Lab",
        url: "https://realxr.in",
        logo: {
          "@type": "ImageObject",
          url: "https://realxr.in/realXrLogo.webp",
        },
      },
    });
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [blog]);

  // Reading progress indicator
  useEffect(() => {
    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [slug]);

  if (!blog) {
    return (
      <div className="min-h-screen pt-32 px-6 text-center text-[#15141a]">
        <h1 className="font-['Syne'] font-extrabold text-3xl sm:text-5xl mb-4">
          Article Not Found
        </h1>
        <p className="font-['Space_Grotesk'] text-[#15141a]/65 mb-8">
          The dispatch you are looking for doesn&apos;t exist or may have moved.
        </p>
        <Link
          to="/blogs"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15141a] text-white text-xs font-mono uppercase tracking-wider hover:bg-[#008f82] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Blogs
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-10 text-[#15141a] relative overflow-hidden">
      {/* Top Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-[3px] z-50 bg-transparent pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-[#00bfae] to-[#ff3d8f] transition-[width] duration-75"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <div className="relative mx-auto max-w-[1280px] px-4 sm:px-7 lg:px-10 pt-20 pb-24">
        {/* Back Link */}
        <Link
          to="/blogs"
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#15141a]/60 hover:text-[#008f82] transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          All Dispatches
        </Link>

        {/* Article Header */}
        <header className="p-6 sm:p-10 rounded-3xl bg-white/80 backdrop-blur-md border border-[#15141a]/10 shadow-[0_12px_40px_rgba(0,0,0,0.05)] mb-10">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#15141a]/55 mb-4">
            <span className="px-3 py-1 rounded-full bg-[#00bfae]/15 text-[#008f82] uppercase font-bold tracking-wider">
              {blog.category}
            </span>
            <span>{blog.date}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {blog.readTime}
            </span>
          </div>

          <h1 className="font-['Syne'] font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#15141a] tracking-tight leading-[1.08] mb-5">
            {blog.title}
          </h1>

          <p className="font-['Space_Grotesk'] text-base sm:text-lg text-[#15141a]/70 leading-relaxed max-w-3xl mb-6">
            {blog.metaDescription}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[#15141a]/10">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-[#15141a] text-white text-xs font-mono font-bold flex items-center justify-center">
                {blog.author?.avatar || "RX"}
              </span>
              <div>
                <div className="text-sm font-bold text-[#15141a]">
                  {blog.author?.name}
                </div>
                <div className="text-xs text-[#15141a]/55">
                  {blog.author?.role} · RealXR Lab
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(blog.tags || []).map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-md text-xs font-mono bg-[#15141a]/5 text-[#15141a]/75"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </header>

        {/* Main Body + Sticky Sidebar */}
        <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-10 items-start">
          <article className="p-6 sm:p-10 rounded-3xl bg-white/80 backdrop-blur-md border border-[#15141a]/10 shadow-[0_8px_32px_rgba(0,0,0,0.04)]">
            <MarkdownRenderer content={blog.content} />
          </article>

          <aside className="space-y-6 lg:sticky lg:top-24">
            {/* Table of Contents */}
            {headings.length > 0 && (
              <div className="p-5 rounded-2xl bg-white/80 backdrop-blur-md border border-[#15141a]/10">
                <h2 className="font-['Syne'] font-bold text-sm uppercase tracking-wider text-[#15141a] mb-3">
                  On This Page
                </h2>
                <nav className="space-y-2">
                  {headings.map((h) => (
                    <a
                      key={h.id}
                      href={`#${h.id}`}
                      className={`block text-xs font-['Space_Grotesk'] text-[#15141a]/70 hover:text-[#008f82] transition-colors ${
                        h.level === 3 ? "pl-3" : "font-medium"
                      }`}
                    >
                      {h.text}
                    </a>
                  ))}
                </nav>
              </div>
            )}

            {/* Related Project CTA */}
            {relatedProject && (
              <div className="p-5 rounded-2xl bg-[#15141a] text-white">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#00F5D4] mb-2">
                  <Layers className="w-3.5 h-3.5" />
                  Related Build
                </div>
                <h3 className="font-['Syne'] font-bold text-lg mb-1.5">
                  {relatedProject.title}
                </h3>
                <p className="text-xs text-zinc-300 leading-relaxed mb-4">
                  {relatedProject.tagline}
                </p>
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#00F5D4] hover:underline"
                >
                  Inspect in Projects
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            {/* Related Event CTA */}
            {relatedEvent && (
              <div className="p-5 rounded-2xl bg-white/80 backdrop-blur-md border border-[#15141a]/10">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#ff3d8f] mb-1.5">
                  Related Event
                </div>
                <h3 className="font-['Syne'] font-bold text-base text-[#15141a] mb-1">
                  {relatedEvent.title}
                </h3>
                <p className="text-xs text-[#15141a]/65 mb-3">
                  {relatedEvent.tagline}
                </p>
                <Link
                  to={`/gallery?event=${relatedEvent.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#008f82] font-bold hover:underline"
                >
                  View Event Gallery
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </aside>
        </div>

        {/* Read Next */}
        {relatedBlogs.length > 0 && (
          <section className="mt-16 pt-12 border-t border-[#15141a]/10">
            <h2 className="font-['Syne'] font-extrabold text-2xl sm:text-3xl text-[#15141a] mb-6">
              Read Next
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedBlogs.map((item) => (
                <BlogCard key={item.slug} blog={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
