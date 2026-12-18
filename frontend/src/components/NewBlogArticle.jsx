import { Link } from "react-router-dom";
import JsonLd from "./JsonLd";
import { SITE_URL, SITE_NAME, createBreadcrumbSchema } from "../utils/schema";
import { newBlogs } from "../data/newBlogs";

const linkClass = "text-blue-600 underline font-medium";

function ArticleText({ children }) {
  return children.split(/(\[(?:[^\]]+)\]\(\/(?:fashion|interior)-design-course-kolkata\))/g).map((part, index) => {
    const link = part.match(/^\[([^\]]+)\]\((\/[^)]+)\)$/);
    return link ? <Link key={index} to={link[2]} className={linkClass}>{link[1]}</Link> : part;
  });
}

export default function NewBlogArticle({ id }) {
  const post = newBlogs.find((item) => item.id === id);
  return (
    <div className="bg-white text-gray-800 font-sans leading-relaxed">
      <JsonLd id={`blog-${id}`} data={{
        "@context": "https://schema.org", "@type": "BlogPosting",
        headline: post.title, description: post.description,
        datePublished: `${post.date}T09:00:00+05:30`,
        author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        mainEntityOfPage: `${SITE_URL}${post.path}`,
      }} />
      <JsonLd id={`blog-${id}-breadcrumbs`} data={createBreadcrumbSchema([
        { name: "Home", url: SITE_URL },
        { name: "Blog", url: `${SITE_URL}/blog` },
        { name: post.title, url: `${SITE_URL}${post.path}` },
      ])} />
      <div className="px-6 py-10 flex justify-center">
        <img src={post.image} alt={post.imageAlt} className="rounded shadow-lg max-w-6xl w-full h-auto" />
      </div>
      <main className="max-w-4xl mx-auto px-6 pb-12">
        <article>
          <Link to="/blog" className={linkClass}>Back to all blogs</Link>
          <h1 className="mt-5 text-2xl md:text-3xl lg:text-4xl font-bold leading-tight text-gray-900">{post.title}</h1>
          <div className="py-2 text-sm text-gray-500">
            <time dateTime={post.date}>{post.displayDate}</time> / {post.category.toUpperCase()}
          </div>
          <p className="mt-4"><ArticleText>{post.intro}</ArticleText></p>
          {post.sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-2xl md:text-3xl font-semibold mt-10 text-gray-900">{section.title}</h2>
              {section.paragraphs?.map((paragraph) => <p key={paragraph} className="mt-4"><ArticleText>{paragraph}</ArticleText></p>)}
              {section.items && <ul className="list-disc pl-6 mt-4 space-y-2">{section.items.map((item) => <li key={item}><ArticleText>{item}</ArticleText></li>)}</ul>}
              {section.source && <p className="mt-4"><a href={section.source.href} target="_blank" rel="noopener noreferrer" className={linkClass}>{section.source.label}</a></p>}
            </section>
          ))}
          <p className="mt-8"><ArticleText>{post.exploreText}</ArticleText></p>
        </article>
        <aside className="mt-10" aria-label="Related articles">
          <h2 className="text-2xl font-semibold text-gray-900">Read next</h2>
          <ul className="mt-4 space-y-3">{newBlogs.filter((item) => item.id !== id).map((item) => <li key={item.id}><Link className={linkClass} to={item.path}>{item.title}</Link></li>)}</ul>
        </aside>
      </main>
    </div>
  );
}
