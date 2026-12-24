# Uday Kumar | AI Engineering & Machine Learning Portfolio

**[Visit my live portfolio](https://uday-kumar193.github.io/udaykr-portfolio/)** · [GitHub](https://github.com/Uday-Kumar193) · [LinkedIn](https://www.linkedin.com/in/uday-kumar-2ba366291/)

I am an Electronics and Communication Engineering undergraduate at the National Institute of Technology Calicut, with interests in generative AI, machine learning, scientific ML, computer vision and intelligent engineering systems. This portfolio brings together my technical projects, research experience, skills and achievements.

## Featured projects

| Project | Focus |
|---|---|
| **ResearchIQ** | Multimodal RAG research assistant with hybrid retrieval, figure analysis and page-level citations. Indexed 883 embeddings across 9 research papers. |
| **PromoGen AI** | AI-assisted discovery and ranking of promising promotional segments from microdrama screenplays. |
| **Neural Network Compression** | ResNet-18 optimization using pruning, quantization and integer linear programming; reported 2.4× compression and 90.3% CIFAR-10 test accuracy. |
| **Seismic P-Wave Detection** | CNN–BiLSTM and signal processing for P-wave detection. |
| **Image Super-Resolution** | Comparison of SRCNN, ESPCN and EDSR for 4× image upscaling; reported EDSR PSNR of 27.31 dB. |
| **Movie Recommendation System** | Content-based recommendations using cosine similarity and TMDb integration. |
| **SMS Spam Classifier** | NLP-based spam detection using TF-IDF and Scikit-learn. |
| **CanSat Ground Control Software** | Browser-based mission telemetry and ground-control dashboard. |
| **Developer Portfolio** | Responsive, data-driven engineering showcase with a separate editable content management system. |

Explore project descriptions, technologies, source links and supporting details on the [live website](https://uday-kumar193.github.io/udaykr-portfolio/#projects).

## Experience

- **AI/ML Research Intern — Protein Function Prediction**, National Institute of Technology Calicut · May–July 2026
- **Summer Internship & Technical Training**, India Space Lab · April–June 2024

## Technical interests

Generative AI and RAG · Deep learning · Computer vision · Scientific machine learning · Model optimization · Signal processing · Edge AI · Backend and deployment

---

## About this website

Portfolio V3.3 is a custom-built static frontend with a Supabase-backed content management system. It is hosted on GitHub Pages over HTTPS.

### Key features

- Responsive desktop and mobile design, light and dark themes.
- Project filtering, detailed case studies, skills, experience, education and achievements.
- Configurable content, navigation, section visibility, visual appearance and branding.
- Separate, authenticated owner workspace with private drafts, preview and publishing.
- Owner-authorized media uploads and password management.
- Optional contact form with spam protection and a private message inbox.

### Technology stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, vanilla JavaScript (ES modules) |
| Backend | Supabase, PostgreSQL, Auth, Storage |
| Hosting | GitHub Pages and GitHub Actions |
| Optional contact service | Supabase Edge Functions, Cloudflare Turnstile, Resend |
| Testing | Node.js test runner, Playwright/Chromium, local PostgreSQL-WASM checks |

### Project structure

```text
udaykr-portfolio/
├── index.html                 # Public portfolio
├── admin/                     # Separate owner workspace and authentication
├── css/                       # Shared styling
├── js/                        # Public application and shared configuration
├── assets/                    # Portfolio media and fonts
├── supabase/                  # Database and optional contact function
├── .github/workflows/         # Deployment automation
├── tests/                     # Automated tests
└── docs/                      # Testing and security notes
```

## Run locally

Clone the repository and start a local HTTP server.

```powershell
git clone https://github.com/Uday-Kumar193/udaykr-portfolio.git
cd udaykr-portfolio
python -m http.server 8000
```

Open [http://localhost:8000/](http://localhost:8000/). The public site runs without a backend using bundled portfolio content.

The owner workspace is located in the `admin/` directory. Initial Supabase account and database setup instructions are included in its **First-time admin setup** section. Editing, publishing and password changes require an authorized account and a configured Supabase backend. No password belongs in the repository.

## Deployment and maintenance

The public site is already deployed at:

**https://uday-kumar193.github.io/udaykr-portfolio/**

GitHub Actions publishes the static website, shared assets and separate admin application from the `main` branch. For source-code changes:

```powershell
git add .
git commit -m "Update portfolio"
git push origin main
```

Once the Supabase backend is connected, routine profile and project updates can be saved and published from the owner workspace without another Git push. Backend connection configuration and application-code changes still require deployment.

## Testing and security

```sh
npm run check
```

The V3.3 package passed 15 automated code tests, Chromium UI tests (including password changes with a simulated Auth service and nested GitHub Pages paths), and local database permission tests. Production GitHub Pages deployment is confirmed; live Supabase authentication, storage, publishing and optional contact-service behavior require configuration and live verification. See [test report](docs/TEST-REPORT.md) and [security checks](docs/SECURITY-TESTS.md).

GitHub Pages source files are publicly accessible. Supabase Auth and PostgreSQL Row Level Security protect private drafts, messages and privileged writes. Only public client configuration belongs in the frontend; database passwords, login passwords, secret/service-role keys and third-party secrets must stay private. Portfolio media uploaded to public Storage is intended for public viewing.

The current bundled PDF is a profile summary, not the official resume. Project metrics are reported from the supplied portfolio content.

---

## Connect with me

- **Portfolio:** [uday-kumar193.github.io/udaykr-portfolio](https://uday-kumar193.github.io/udaykr-portfolio/)
- **GitHub:** [@Uday-Kumar193](https://github.com/Uday-Kumar193)
- **LinkedIn:** [Uday Kumar](https://www.linkedin.com/in/uday-kumar-2ba366291/)

Thank you for visiting!
