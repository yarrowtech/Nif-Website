# SEO Report: NIF Global Kolkata Lindsay Street Website

Date: August 20, 2026

## Overview

The site has a decent SEO foundation for a React-based website. Most of the important public pages already have titles, descriptions, canonicals, and some structured data. The main SEO gaps are technical: the site is a client-side SPA, the sitemap is incomplete, the robots file name is inconsistent, and social preview metadata is not applied consistently across pages.

## Overall Score

- Technical SEO: 5.5/10
- On-page SEO: 7/10
- Structured data: 8/10
- Crawlability: 5/10
- Social sharing: 4/10

Overall: 6/10

## What Is Working

- Core pages use `Helmet` for SEO metadata.
- Important pages have unique titles and canonical URLs.
- Structured data is already in place for organization, courses, FAQ, breadcrumbs, and events.
- The route names are readable and keyword-focused, which helps relevance.

## Main Issues

- The site is a SPA, so indexing depends on client-side rendering.
- The sitemap only includes a small set of pages, not the full public site.
- `Robot.txt` should be renamed to `robots.txt`.
- Open Graph and Twitter metadata are missing on several important pages.
- The About page uses two H1 tags, which is not ideal for semantic structure.
- Some preload URLs in `index.html` look incorrect for production use.

## Priority Fixes

1. Rename `Robot.txt` to `robots.txt`.
2. Add all indexable public pages to the sitemap.
3. Add Open Graph and Twitter metadata to the homepage, course pages, blog, FAQ, and contact page.
4. Keep only one H1 on the About page.
5. Fix the preload paths in `index.html`.
6. Consider prerendering or SSR for better crawlability.

## Bottom Line

The website is already stronger than a basic brochure site, but it still needs crawlability and metadata cleanup before it can be considered fully SEO-ready. The biggest wins will come from fixing the sitemap, robots file, social tags, and SPA rendering limitations.
