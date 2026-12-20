# AGENTS.md: Full Build Prompt

You are a senior front-end engineer and UI designer. Build a complete, production-ready personal brand website, newsletter, and blog for a professional DevOps engineer. Follow every section below. Do not copy text, images, or branding from any other site. The layout is inspired by a modern newsletter publication, but every asset and word must be original.

Replace everything in [BRACKETS] with the owner's real details. If a detail is missing, ask me before inventing it. Never invent certifications, employers, or credentials.

---

## 1. Owner profile (fill in)

- Full name: [YOUR NAME]
- Brand / site name: [BRAND NAME]
- Role: Professional DevOps Engineer ([Cloud / Platform / SRE focus])
- Years of experience: [N]
- Location: [CITY, COUNTRY]
- Short bio (2 lines): [BIO]
- Tagline: [TAGLINE, e.g. "Practical DevOps, cloud, and automation, explained simply."]
- Profile photo: [PATH TO PHOTO] (circular avatar, 96px in hero, 36px in header)
- Contact email: [EMAIL]

### Social media (show in hero, footer, About page, and JSON-LD)

- LinkedIn: [URL]
- GitHub: [URL]
- YouTube: [URL]
- Instagram: [URL]
- X / Twitter: [URL]
- Discord / Telegram / WhatsApp channel: [URL]
- Topmate / Calendly: [URL]

All social links open in a new tab with `rel="noopener noreferrer"` and have an `aria-label`.

### Certifications (fill in, only real ones)

| Certification | Issuer | Year | Credential ID / Verify URL | Badge image |
|---|---|---|---|---|
| [e.g. AWS Certified Solutions Architect] | [Amazon Web Services] | [YEAR] | [URL] | [PATH] |
| [e.g. Certified Kubernetes Administrator (CKA)] | [CNCF] | [YEAR] | [URL] | [PATH] |
| [e.g. HashiCorp Terraform Associate] | [HashiCorp] | [YEAR] | [URL] | [PATH] |
| [ADD MORE] | | | | |

Also list in-progress certifications as "In progress" with a target date.

---

## 2. Tech stack (zero cost)

- Framework: Astro (static output, minimal JavaScript)
- Styling: Tailwind CSS with CSS variables for the theme
- Language: TypeScript where useful
- Content: Markdown/MDX in Astro Content Collections (no database)
- Search: Pagefind (client-side, free, built at build time)
- Newsletter: Brevo or MailerLite free plan, called through a Cloudflare Pages Function so the API key stays secret
- Comments (optional): Giscus (GitHub Discussions)
- Analytics: Cloudflare Web Analytics or Plausible Community (privacy friendly)
- Hosting: Cloudflare Pages (alternatives: Netlify, GitHub Pages)
- CI/CD: GitHub Actions (build, lint, link check, Lighthouse)
- Icons: Lucide or Simple Icons
- Fonts: self-hosted Poppins (headings) and Inter (body), `font-display: swap`

Commands to support:

```
npm install
npm run dev
npm run build
npm run preview
```

---

## 3. Visual design

### Theme
Dark-first design with a light mode toggle. Modern, clean, technical, and professional. A subtle dotted-grid pattern in the hero background fading out at the bottom.

### Color palette

| Token | Hex | Use |
|---|---|---|
| --bg | #050706 | Page background |
| --surface | #0c1210 | Cards, inputs |
| --surface-2 | #121b17 | Hover states, chips |
| --border | #1f2c26 | Card and input borders |
| --accent | #6ee7a8 | Brand green: title, buttons, links, hearts |
| --accent-strong | #34d399 | Button hover |
| --accent-ink | #04110b | Text on accent buttons |
| --text | #f1f5f3 | Primary text |
| --muted | #98a6a0 | Secondary text, dates |
| --danger | #f87171 | Errors |

Light mode: --bg #f6f8f7, --surface #ffffff, --border #dbe3df, --text #0f1a15, --accent #0f9d63. Keep contrast at WCAG AA or better.

### Typography
- Site title in hero: Poppins 600, 56 to 64px desktop, 40px mobile, green accent color
- Headings: Poppins 600
- Body: Inter 400/500, 16 to 18px, line-height 1.6, line length under 75 characters
- Card titles: Poppins 600, 18 to 20px

### Shape and spacing
- Border radius: 12px on cards, 8px on inputs and buttons, 999px on chips and social icons
- Max content width: 1200px, 24px side padding
- Card shadow: none by default; border highlights to --accent on hover

---

## 4. Page layout (match this structure)

### Header (sticky)
- Left: circular avatar + name
- Right: Login button (outlined), Subscribe button (green), theme toggle, hamburger menu on mobile
- Nav links: Home, Posts, About, Certifications, Projects, Career, Docs, Contact

### Hero
- Centered circular avatar (96px) with green ring
- Large green site title
- 2 to 3 line description in white
- Email signup: input with mail icon and green "Subscribe" button attached on the right
- Inline success and error message below the form
- "Follow me on my socials" label with a row of circular icon buttons (LinkedIn, GitHub, YouTube, Instagram, X, Discord)
- Dotted-grid background

### Featured Posts
- Section title "Featured Posts"
- 3-column grid (2 on tablet, 1 on mobile)
- Each card: thumbnail (16:9), date, heart/like count, title (max 2 lines), description (max 3 lines), author row with small avatar and name
- Cards with `featured: true` in frontmatter

### Search and filters
- Full-width search bar "Search posts..." (Pagefind)
- Tag chips: AI, Cloud, DevOps, Kubernetes, Terraform, CI/CD, Security, Interviews, Career
- Selecting a chip filters the grid

### Latest Posts
- Same card design, 3-column grid, 12 per page
- Pagination: First, Back, page numbers, Next, Last (current page highlighted)

### Footer
- Left: avatar + name
- Center: Home, Posts, Authors/About links
- Right: second email signup + social icons
- Bottom: copyright and a small "Built with Astro" credit

---

## 5. Pages to build

1. **Home**: sections above
2. **Posts index** and **Post page**: cover image, title, date, reading time, tags, table of contents, code blocks with copy button, share buttons, related posts, newsletter CTA, previous/next
3. **About**: professional DevOps engineer profile, bio, photo, skills, tools, work philosophy, social links, contact button
4. **Certifications**: grid of badge cards (name, issuer, year, verify link), plus an "In progress" group
5. **Projects**: cards with title, description, tech tags, GitHub and live links, architecture diagram image
6. **Career**: vertical timeline of jobs, milestones, and updates (Markdown files in `src/content/career/`)
7. **Docs**: documentation and learning notes in `src/content/docs/` with sidebar navigation
8. **Contact**: form (via free form service or function) plus email and social links
9. **Tags** pages, **404**, **RSS feed**, **sitemap**

### Skills to show on About (edit to match the owner)
Cloud: AWS, Azure, GCP. Containers: Docker, Kubernetes, Helm. IaC: Terraform, Ansible. CI/CD: GitHub Actions, GitLab CI, Jenkins, ArgoCD. Monitoring: Prometheus, Grafana, ELK. Scripting: Bash, Python. Security: DevSecOps, IAM, secrets management.

---

## 6. Content structure

```
src/content/
  posts/     *.md   (blog posts)
  career/    *.md   (career updates)
  docs/      *.md   (documentation)
  certs/     *.md   (one file per certification)
  projects/  *.md   (one file per project)
```

Post frontmatter:

```
---
title: ""
description: ""        # 140 to 160 characters, used for SEO
date: 2026-01-01
updated: 2026-01-01
tag: ["DevOps"]
cover: "/images/posts/slug.webp"
coverAlt: ""
featured: false
draft: false
---
```

Rules: `draft: true` is excluded from lists, sitemap, and RSS. Sort by date, newest first. The filename is the URL slug.

---

## 7. SEO requirements (critical)

- Unique `<title>` (under 60 characters) and meta description (140 to 160 characters) on every page
- Canonical URL on every page
- Open Graph and Twitter Card tags with a 1200x630 image (auto-generate per post if possible)
- JSON-LD structured data:
  - `Person` on Home/About (name, jobTitle "DevOps Engineer", image, sameAs = all social links, alumniOf, hasCredential for each certification)
  - `WebSite` with search action
  - `BlogPosting` on each post (headline, datePublished, dateModified, author, image)
  - `BreadcrumbList` on inner pages
- `sitemap.xml`, `robots.txt`, and RSS at `/rss.xml`
- One `<h1>` per page, logical heading order, semantic HTML
- Descriptive image alt text; images as WebP/AVIF with width, height, and lazy loading
- Clean lowercase URLs, no trailing-slash duplicates
- Internal links between related posts and tags
- Lighthouse targets on mobile: Performance 95+, Accessibility 100, Best Practices 100, SEO 100
- Core Web Vitals: LCP under 2.5s, CLS under 0.1, INP under 200ms

---

## 8. Newsletter behavior

- Form validates the email on the client, then POSTs to `/api/subscribe`
- The serverless function adds the contact to the email provider list using an environment variable (`BREVO_API_KEY` or `MAILERLITE_API_KEY`)
- Show loading, success ("Check your inbox to confirm"), and clear error states
- Use double opt-in, a honeypot field for spam, and basic rate limiting
- Every email includes an unsubscribe link and the sender's contact details
- Never expose API keys in client code

---

## 9. Accessibility and performance

- Fully responsive from 360px to 1440px+
- Visible keyboard focus, skip-to-content link, proper ARIA labels
- Respect `prefers-reduced-motion` and `prefers-color-scheme`
- Minimal motion: only hover border changes and the mobile menu transition
- Ship as little JavaScript as possible; use Astro islands only for search, theme toggle, and the signup form

---

## 10. Security and privacy

- No secrets in the repo; use `.env` and Cloudflare environment variables
- Add security headers via `public/_headers` (CSP, X-Content-Type-Options, Referrer-Policy)
- Cookie-free analytics, so no consent banner is needed
- Add a Privacy Policy page

---

## 11. Rules for the agent

- Ask before adding any paid service or dependency
- Keep commits small, with clear messages
- Do not commit `.env` or `node_modules`
- Run `npm run build` and fix all errors before finishing
- Use real content from me; use obvious placeholders (e.g. "[YOUR NAME]") when something is missing
- Do not invent facts, credentials, or testimonials

## 12. Definition of done

- Build passes with no errors or warnings
- All pages render correctly on mobile, tablet, and desktop in dark and light mode
- Lighthouse scores meet the targets in section 7
- All social links and certification verify links work
- Sitemap, RSS, robots.txt, and structured data validate
- README explains how to add a post, a certification, and a career update
