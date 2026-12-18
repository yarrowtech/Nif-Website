import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import pages from '../seo-pages.json';

export default function Seo() {
  const { pathname } = useLocation();
  const path = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const page = pages.find(item => item.path.toLowerCase() === path.toLowerCase());
  if (!page) return <Helmet priority={10}><meta name="robots" content="noindex,follow" /></Helmet>;
  return <Helmet>
    <title>{page.title}</title>
    <meta name="description" content={page.description} />
    {page.keywords && <meta name="keywords" content={page.keywords} />}
    <meta name="robots" content={page.noindex ? "noindex,follow" : "index,follow"} />
    <link rel="canonical" href={`https://nifglobalkolkatalindsay.com${page.path}`} />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="NIF Global Kolkata Lindsay Street" />
    <meta property="og:title" content={page.title} />
    <meta property="og:description" content={page.description} />
    <meta property="og:url" content={`https://nifglobalkolkatalindsay.com${page.path}`} />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content={page.title} />
    <meta name="twitter:description" content={page.description} />
  </Helmet>;
}
