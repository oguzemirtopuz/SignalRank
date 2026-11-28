# ⚡ SignalRank — AI Search Visibility (GEO) & Competitor Citation Auditor

<div align="center">

[![Next.js 14](https://img.shields.io/badge/Next.js-14-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase RLS](https://img.shields.io/badge/Supabase-RLS-3ECF8E?style=for-the-badge&logo=supabase&logoColor=black)](https://supabase.com/)
[![Google Gemini](https://img.shields.io/badge/AI-Gemini_1.5_Flash-8E75C2?style=for-the-badge&logo=google-gemini&logoColor=white)](https://ai.google.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)
[![Bilingual](https://img.shields.io/badge/i18n-EN%20%7C%20TR-indigo?style=for-the-badge)](README.md)

<h3>Discover why ChatGPT, Perplexity, and Gemini recommend your competitors instead of you — and fix your technical AI readiness in 60 seconds.</h3>

<br />
<img src="preview.gif" width="850" alt="SignalRank Preview" />

</div>

---

## 🎯 Why SignalRank? (The 60-Second GEO Law)

B2B buyers no longer scroll through ten blue links. They ask AI answer engines: *"What is the best B2B tool for X?"*
If your domain silently blocks `GPTBot` in `robots.txt`, lacks an `/llms.txt` manifest, or omits `SoftwareApplication` JSON-LD schemas, LLMs skip your product and cite your competitors.

**SignalRank** sends real-time HTTP requests to your website and up to **3 competitors**, scores technical GEO readiness (`0–100`), and generates ready-to-paste `llms.txt` and `JSON-LD` fixes.

---

## 🔥 Feature Matrix

| Capability | Details |
|---|---|
| **Live AI Crawler Audit** | Inspects `robots.txt` for `GPTBot`, `PerplexityBot`, `ClaudeBot`, and `Google-Extended` |
| **`/llms.txt` Verification & Generator** | Checks root `/llms.txt` presence and auto-generates a compliant Markdown manifest |
| **JSON-LD Schema Extractor** | Parses `<script type="application/ld+json">` blocks and builds `SoftwareApplication` schemas |
| **3-Competitor Benchmarking** | Crawls your site and up to 3 competitors in parallel with side-by-side scoring |
| **Gemini AI Diagnosis** | Pinpoints exact citation gaps in English & Turkish with deterministic fail-safe fallback |
| **Zero-Crash Demo Mode** | Works out-of-the-box without Supabase or Gemini env keys via local storage persistence |

---

## 🏗️ Architecture Pipeline

```
  Target URL + Up to 3 Competitors
                 │
                 ▼
  ┌───────────────────────────────────────────────┐
  │  POST /api/audit (Parallel Live HTTP Crawler) │
  │  • HTML (Title, Meta, H1/H2, Pricing, Comp.)  │
  │  • /robots.txt (AI Crawler Access Rules)      │
  │  • /llms.txt (LLM Manifest Detection)         │
  │  • JSON-LD Schema.org Extraction              │
  └───────────────────────────────────────────────┘
                 │
                 ▼
  ┌───────────────────────────────────────────────┐
  │  Gemini 1.5 Flash + Deterministic Fallback    │
  │  • Bilingual Diagnosis (TR / EN)              │
  │  • Ready-to-Paste /llms.txt & JSON-LD         │
  └───────────────────────────────────────────────┘
                 │
                 ▼
  ┌───────────────────────────────────────────────┐
  │  Supabase Multi-Tenant RLS / Local Demo Store │
  └───────────────────────────────────────────────┘
```

---

## 📡 API Reference (cURL)

### Run Live GEO Audit
```bash
curl -X POST http://localhost:3000/api/audit \
  -H "Content-Type: application/json" \
  -d '{
    "targetUrl": "https://vercel.com",
    "competitorUrls": ["https://netlify.com", "https://render.com"]
  }'
```

### Health Check
```bash
curl http://localhost:3000/api/health
```

---

## 🚀 Getting Started

1. **Clone & Install:**
   ```bash
   git clone https://github.com/oguzemirtopuz/SignalRank.git
   cd SignalRank
   npm install
   ```

2. **Environment (Optional — runs in Local Demo Mode without keys):**
   ```bash
   cp .env.example .env.local
   ```

3. **Run Development Server & Tests:**
   ```bash
   npm run dev
   npm test
   ```

---

## 👤 Author

**Oğuz Emir Topuz**  
*Autonomous AI Systems · Deployed SaaS · Developer Tools*  
- 🐙 GitHub: [@oguzemirtopuz](https://github.com/oguzemirtopuz)  
- 🌐 Portfolio: [oguzemirtopuz.github.io](https://oguzemirtopuz.github.io/)  

## 📄 License

Licensed under the [MIT License](LICENSE).
