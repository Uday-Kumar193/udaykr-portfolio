
<!-- ================= HEADER ================= -->

<div align="center">

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:0D1117,45:123B56,100:168C9E&height=240&section=header&text=Uday%20Kumar&fontSize=65&fontColor=FFFFFF&fontAlignY=35&desc=AI%20Engineering%20%7C%20Machine%20Learning%20%7C%20Research&descSize=18&descAlignY=57&animation=fadeIn"/>

### AI Engineering | Machine Learning | Generative AI | Python

**Electronics & Communication Engineering — NIT Calicut**

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=500&size=21&duration=3000&pause=1000&color=24B8C4&center=true&vCenter=true&width=750&lines=Building+Intelligent+AI+Systems;Multimodal+RAG+and+LLM+Applications;Deep+Learning+and+Model+Optimization;Scientific+Machine+Learning;Turning+Research+into+Real-World+Solutions" alt="Typing Animation"/>

<br>

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/uday-kumar-2ba366291/)
[![GitHub](https://img.shields.io/badge/GitHub-Explore_My_Work-181717?style=for-the-badge&logo=github)](https://github.com/Uday-Kumar193)
[![Email](https://img.shields.io/badge/Email-Contact_Me-D14836?style=for-the-badge&logo=gmail&logoColor=white)](mailto:uday_b230594ec@nitc.ac.in)

![Location](https://img.shields.io/badge/Location-Kozhikode%2C_Kerala-168C9E?style=flat-square)
![Education](https://img.shields.io/badge/Education-NIT_Calicut-123B56?style=flat-square)
![Focus](https://img.shields.io/badge/Focus-AI_Engineering-7C3AED?style=flat-square)

<br>

[About](#about-me) •
[Projects](#featured-projects) •
[Experience](#internship-experience) •
[Skills](#technical-skills) •
[Education](#education) •
[Contact](#contact)

</div>

---

## About Me

I am **Uday Kumar**, a final-year Electronics and Communication Engineering undergraduate at the **National Institute of Technology Calicut (NITC)**, with hands-on experience in AI engineering, machine learning, deep learning, and generative AI.

My work spans multimodal Retrieval-Augmented Generation, LLM integration, neural network optimization, scientific machine learning, computer vision, and intelligent engineering systems.

I enjoy translating research concepts into practical applications and building reliable, efficient, and scalable AI solutions for real-world problems.

- **Current Focus:** AI Engineering, Generative AI and LLM applications.
- **Research Interests:** Scientific ML, computational biology and signal processing.
- **Engineering Interests:** Model optimization, edge AI and intelligent systems.
- **Career Interests:** AI Engineer, ML Engineer, Generative AI Engineer and Research Engineer.
- **Location:** Kozhikode, Kerala, India.

---

## Engineering Highlights

<div align="center">

<table>
<tr>
<td align="center" width="25%">

<h2>883</h2>
<b>Indexed Embeddings</b>
<br>
<sub>Multimodal RAG</sub>

</td>
<td align="center" width="25%">

<h2>2.4×</h2>
<b>Model Compression</b>
<br>
<sub>ResNet-18</sub>

</td>
<td align="center" width="25%">

<h2>90.3%</h2>
<b>Test Accuracy</b>
<br>
<sub>Compressed Model</sub>

</td>
<td align="center" width="25%">

<h2>27.31 dB</h2>
<b>PSNR</b>
<br>
<sub>Image Super-Resolution</sub>

</td>
</tr>
</table>

</div>

---

## Featured Projects

### 01. ResearchIQ — Multimodal AI Research Assistant

![Generative AI](https://img.shields.io/badge/Generative_AI-168C9E?style=flat-square)
![RAG](https://img.shields.io/badge/Multimodal_RAG-7C3AED?style=flat-square)
![Hackathon](https://img.shields.io/badge/HCLTech-Hackathon-005BBB?style=flat-square)
![Deployment](https://img.shields.io/badge/Deployment-Streamlit_Cloud-22C55E?style=flat-square)

Developed and deployed a multimodal AI research assistant that enables users to retrieve information, analyze visual content, and answer questions across multiple research papers with page-level citations.

**Key Contributions**

- Built a multimodal RAG pipeline for research-paper question answering.
- Supported visual analysis and cross-document comparison.
- Indexed 883 embeddings of 384 dimensions across 9 research papers.
- Implemented hybrid retrieval using BM25 and dense vector search.
- Used HNSW indexing and Reciprocal Rank Fusion (RRF).
- Integrated Google Gemini API with retry mechanisms.
- Developed an interactive Streamlit interface.
- Deployed the application on Streamlit Community Cloud.

**System Architecture**

```mermaid
flowchart TD
    A[Research Papers] --> B[PyMuPDF Extraction]
    B --> C[Text and Visual Metadata]
    C --> D[Chunking and Preprocessing]
    D --> E[FastEmbed Embeddings]
    E --> F[ChromaDB HNSW Index]
    D --> G[BM25 Index]
    H[User Query] --> I[Hybrid Retrieval]
    F --> I
    G --> I
    I --> J[Reciprocal Rank Fusion]
    J --> K[Retrieved Context]
    K --> L[Gemini LLM]
    L --> M[Answer with Page Citations]
```

**Technology Stack**

`Python` `FastEmbed` `ChromaDB` `BM25` `HNSW` `RRF` `Gemini` `PyMuPDF` `FastAPI` `Streamlit`

[![Repository](https://img.shields.io/badge/View_Source_Code-181717?style=for-the-badge&logo=github)](https://github.com/Uday-Kumar193/ResearchIQ-Multimodal-RAG)

---

### 02. PromoGen AI — Microdrama Promo Discovery

![Generative AI](https://img.shields.io/badge/Generative_AI-168C9E?style=flat-square)
![Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=flat-square)
![Prototype](https://img.shields.io/badge/Status-Deployed_Prototype-22C55E?style=flat-square)

An AI-assisted promotional content discovery system designed to identify and rank promising promotional segments from microdrama screenplays.

**Key Contributions**

- Screenplay-based promotional candidate analysis.
- Dramatic event, hook and cliffhanger evaluation.
- Google Gemini-assisted promotional evaluation.
- Interactive candidate ranking and comparison.
- Visualization of strengths and weaknesses.
- CSV and JSON export functionality.

**System Workflow**

```mermaid
flowchart LR
    A[Screenplays] --> B[Episode Processing]
    B --> C[Promo Candidates]
    C --> D[Gemini Evaluation]
    D --> E[Ranking Results]
    E --> F[Streamlit Dashboard]
```

The deployed prototype explores previously generated promotional recommendations and evaluation results. Real-time screenplay processing and new AI evaluations are planned extensions.

**Technology Stack**

`Python` `Google Gemini API` `Streamlit` `Pandas` `JSON` `CSV`

[![Repository](https://img.shields.io/badge/Source_Code-181717?style=for-the-badge&logo=github)](https://github.com/Uday-Kumar193/PromoGen-AI)
[![Live Demo](https://img.shields.io/badge/Live_Demo-FF4B4B?style=for-the-badge&logo=streamlit&logoColor=white)](https://promogen-ai-aqz86ns7tg2sgtsn2z2fcb.streamlit.app/)

---

### 03. Joint Optimization of Neural Network Compression

![Deep Learning](https://img.shields.io/badge/Deep_Learning-168C9E?style=flat-square)
![Optimization](https://img.shields.io/badge/Model_Optimization-7C3AED?style=flat-square)
![Dataset](https://img.shields.io/badge/Dataset-CIFAR--10-005BBB?style=flat-square)

**Duration:** August – November 2026

Investigated neural network compression techniques to improve model memory efficiency while preserving classification performance.

**Key Contributions**

- Optimized ResNet-18 using the CIFAR-10 dataset.
- Applied neural network pruning and quantization.
- Explored greedy optimization heuristics.
- Formulated integer linear programming approaches.
- Evaluated compression under memory constraints.
- Analyzed trade-offs between model size and accuracy.

**Results**

| Evaluation Metric | Result |
| :--- | :---: |
| Model | ResNet-18 |
| Dataset | CIFAR-10 |
| Compression Ratio | **2.4×** |
| Test Accuracy | **90.3%** |

**Optimization Pipeline**

```mermaid
flowchart LR
    A[ResNet-18] --> B[Pruning]
    B --> C[Quantization]
    C --> D[Optimization]
    D --> E[Compressed Model]
    E --> F[Accuracy Evaluation]
```

**Technology Stack**

`Python` `Deep Learning` `ResNet-18` `Pruning` `Quantization` `Integer Linear Programming`

<!-- Add repository link when available -->

---

### 04. Real-Time P-Wave Detection Using Seismic Data

![Scientific ML](https://img.shields.io/badge/Scientific_ML-168C9E?style=flat-square)
![Signal Processing](https://img.shields.io/badge/Signal_Processing-7C3AED?style=flat-square)
![Status](https://img.shields.io/badge/Status-Ongoing-22C55E?style=flat-square)

**Duration:** September 2026 – Present

Developing a deep learning and signal processing pipeline for detecting seismic P-waves, with potential applications in earthquake early-warning systems.

**Key Contributions**

- Used the Stanford Earthquake Dataset (STEAD).
- Processed seismic signals using four-second windows.
- Extracted time-frequency features using STFT.
- Developed a Conv2D–BiLSTM classification architecture.
- Combined spatial and temporal feature learning.
- Explored low-latency edge deployment.

**System Architecture**

```mermaid
flowchart LR
    A[Seismic Waveform] --> B[4-Second Windows]
    B --> C[STFT Features]
    C --> D[Conv2D]
    D --> E[BiLSTM]
    E --> F[P-Wave Classification]
```

**Technology Stack**

`Python` `CNN` `BiLSTM` `STFT` `STEAD` `Signal Processing` `Deep Learning`

<!-- Add repository link when available -->

---

### 05. Image Super-Resolution Using Deep Learning

![Computer Vision](https://img.shields.io/badge/Computer_Vision-168C9E?style=flat-square)
![Deep Learning](https://img.shields.io/badge/Deep_Learning-7C3AED?style=flat-square)
![Dataset](https://img.shields.io/badge/Dataset-DIV2K-005BBB?style=flat-square)

**Duration:** August – November 2026

Implemented and compared deep learning architectures for single-image super-resolution to reconstruct high-resolution images from low-resolution inputs.

**Key Contributions**

- Compared SRCNN, ESPCN and EDSR architectures.
- Used the DIV2K image dataset.
- Evaluated models for 4× image upscaling.
- Conducted performance evaluation on 100 test images.
- Compared reconstruction quality using PSNR and MSE.

**Results Using EDSR**

| Evaluation Metric | Result |
| :--- | :---: |
| Upscaling Factor | **4×** |
| Test Images | **100** |
| PSNR | **27.3107 dB** |
| MSE | **0.002811** |

**Technology Stack**

`Python` `Computer Vision` `SRCNN` `ESPCN` `EDSR` `DIV2K` `Deep Learning`

<!-- Add repository link when available -->

---

## Additional Projects

<table>
<tr>
<td width="50%" valign="top">

<h3>🎥 Movie Recommendation System</h3>

A content-based movie recommendation engine using movie metadata, similarity analysis and TMDb API integration.

<p>
<code>Python</code>
<code>Cosine Similarity</code>
<code>Machine Learning</code>
<code>Streamlit</code>
</p>

<a href="https://github.com/Uday-Kumar193/Movies-Recommender-System">
<img src="https://img.shields.io/badge/Source_Code-181717?style=flat-square&logo=github"/>
</a>

<a href="https://movies-recommender-system-kbdf.onrender.com">
<img src="https://img.shields.io/badge/Live_Demo-168C9E?style=flat-square"/>
</a>

</td>
<td width="50%" valign="top">

<h3>📩 SMS Spam Classifier</h3>

An NLP-based machine learning application that classifies SMS messages as spam or legitimate using TF-IDF features.

<p>
<code>Python</code>
<code>NLTK</code>
<code>TF-IDF</code>
<code>Scikit-learn</code>
</p>

<a href="https://github.com/Uday-Kumar193/sms-spam--classifier">
<img src="https://img.shields.io/badge/Source_Code-181717?style=flat-square&logo=github"/>
</a>

<a href="https://sms-spam-classifier-hizh.onrender.com">
<img src="https://img.shields.io/badge/Live_Demo-168C9E?style=flat-square"/>
</a>

</td>
</tr>
<tr>
<td width="50%" valign="top">

<h3>🛰️ CanSat Ground Control Software</h3>

A browser-based ground control dashboard for CanSat mission telemetry visualization and operational data monitoring.

<p>
<code>JavaScript</code>
<code>HTML</code>
<code>Telemetry</code>
</p>

<a href="https://github.com/Uday-Kumar193/Ground-Control-Software-GCS-">
<img src="https://img.shields.io/badge/Source_Code-181717?style=flat-square&logo=github"/>
</a>

</td>
<td width="50%" valign="top">

<h3>🌐 Personal Developer Portfolio</h3>

A personal website showcasing my engineering background, projects, technical skills and research interests.

<p>
<code>HTML</code>
<code>CSS</code>
<code>JavaScript</code>
</p>

<a href="https://github.com/Uday-Kumar193/udaykr-portfolio">
<img src="https://img.shields.io/badge/Source_Code-181717?style=flat-square&logo=github"/>
</a>

</td>
</tr>
</table>

<div align="center">

[![Repositories](https://img.shields.io/badge/Explore_All_Repositories-168C9E?style=for-the-badge&logo=github)](https://github.com/Uday-Kumar193?tab=repositories)

</div>

---

## Internship Experience

### 🧬 AI/ML Research Intern — Protein Function Prediction

**National Institute of Technology Calicut**

`May 2026 – July 2026`

![Research](https://img.shields.io/badge/Research-Scientific_ML-168C9E?style=flat-square)
![Bioinformatics](https://img.shields.io/badge/Bioinformatics-7C3AED?style=flat-square)
![CAFA-6](https://img.shields.io/badge/Challenge-CAFA--6-005BBB?style=flat-square)

Worked on deep learning approaches for protein function prediction as part of the CAFA-6 challenge.

**Key Contributions**

- Developed protein function prediction models using ESM-2.
- Explored graph neural networks and self-supervised learning.
- Extracted protein language model embeddings.
- Constructed Gene Ontology graphs.
- Explored multimodal integration of protein sequence, ontology and taxonomy features.
- Investigated multi-label classification approaches.

**Research Pipeline**

```mermaid
flowchart TD
    A[Protein Sequences] --> B[ESM-2 Embeddings]
    C[Gene Ontology] --> D[Ontology Graph]
    D --> E[Graph Neural Network]
    F[Taxonomy Features] --> G[Feature Integration]
    B --> G
    E --> G
    G --> H[Multi-label Classification]
    H --> I[Protein Function Predictions]
```

**Technology Stack**

`Python` `PyTorch` `ESM-2` `GNN` `Self-Supervised Learning` `Gene Ontology` `Bioinformatics`

---

### 🛰️ India Space Lab

**Summer Internship & Technical Training Program**

`April 2024 – June 2024`

- Developed Ground Control Software for CanSat missions.
- Worked on telemetry visualization and mission monitoring.
- Performed drone guidance and control simulations using Python.
- Conducted FEM and CFD analysis of rocket fins using SimScale.
- Documented simulation results and technical findings.
- Gained exposure to aerospace systems and control engineering.

**Technology Stack**

`Python` `Control Systems` `Simulation` `Telemetry` `SimScale` `FEM` `CFD`

---

## Technical Skills

### Programming Languages

<div align="center">

<img src="https://skillicons.dev/icons?i=python,cpp,matlab,js,html,css&theme=dark"/>

<br><br>

![SQL](https://img.shields.io/badge/SQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)

</div>

### Generative AI & Information Retrieval

<div align="center">

![Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white)
![Hugging Face](https://img.shields.io/badge/Hugging_Face-FFD21E?style=for-the-badge&logo=huggingface&logoColor=black)
![RAG](https://img.shields.io/badge/RAG-168C9E?style=for-the-badge)
![ChromaDB](https://img.shields.io/badge/ChromaDB-7C3AED?style=for-the-badge)
![FastEmbed](https://img.shields.io/badge/FastEmbed-005BBB?style=for-the-badge)

</div>

`LLM APIs` `Prompt Engineering` `Transformers` `GPT` `BERT` `BM25` `HNSW` `RRF` `Hybrid Retrieval` `Vector Search`

### Machine Learning & Deep Learning

<div align="center">

<img src="https://skillicons.dev/icons?i=pytorch,tensorflow,sklearn,opencv&theme=dark"/>

</div>

<br>

`CNN` `RNN` `LSTM` `BiLSTM` `GNN` `Model Evaluation` `Pruning` `Quantization` `Self-Supervised Learning`

### Computer Vision & Explainable AI

<div align="center">

![YOLO](https://img.shields.io/badge/YOLO-111F68?style=for-the-badge)
![OpenCV](https://img.shields.io/badge/OpenCV-5C3EE8?style=for-the-badge&logo=opencv&logoColor=white)
![U-Net](https://img.shields.io/badge/U--Net-168C9E?style=for-the-badge)
![XAI](https://img.shields.io/badge/Explainable_AI-7C3AED?style=for-the-badge)

</div>

`Faster R-CNN` `Image Segmentation` `Object Detection` `Image Super-Resolution` `CAM` `SHAP` `LIME`

### AI Engineering & Deployment

<div align="center">

<img src="https://skillicons.dev/icons?i=fastapi,git,github,vscode,gcp&theme=dark"/>

<br><br>

![Streamlit](https://img.shields.io/badge/Streamlit-FF4B4B?style=for-the-badge&logo=streamlit&logoColor=white)
![Render](https://img.shields.io/badge/Render-000000?style=for-the-badge&logo=render&logoColor=white)

</div>

`FastAPI` `Streamlit` `LLM Integration` `API Retry Mechanisms` `Google Cloud (Basic)` `Application Deployment`

### Data Processing & Development Tools

<div align="center">

![NumPy](https://img.shields.io/badge/NumPy-013243?style=for-the-badge&logo=numpy&logoColor=white)
![Pandas](https://img.shields.io/badge/Pandas-150458?style=for-the-badge&logo=pandas&logoColor=white)
![Jupyter](https://img.shields.io/badge/Jupyter-F37626?style=for-the-badge&logo=jupyter&logoColor=white)
![NLTK](https://img.shields.io/badge/NLTK-168C9E?style=for-the-badge)
![PyMuPDF](https://img.shields.io/badge/PyMuPDF-7C3AED?style=for-the-badge)

</div>

---

## Education

### National Institute of Technology Calicut (NITC)

**Bachelor of Technology — Electronics and Communication Engineering**

`2023 – Present`

Kozhikode, Kerala, India

**Relevant Coursework**

- Foundations of Machine Learning
- Neural Networks and Deep Learning
- Predictive AI and Generative AI
- AI for Text, Image and Video Processing

### Jawahar Navodaya Vidyalaya

**Senior Secondary Education**

`2021 – 2023`

**Secondary Education**

`2020 – 2021`

---

## Certifications & Achievements

| Category | Achievement |
| :--- | :--- |
| Certification | NPTEL — Large Language Models |
| Hackathon | HCLTech Hackathon — ResearchIQ |
| Competitive Examination | Qualified JEE Main and JEE Advanced |
| Scholarship | Dakshana Foundation Scholar |
| Academic Background | Jawahar Navodaya Vidyalaya Scholar |
| Volunteering | Active Dakshana Foundation Volunteer |

---

## Research & Technical Interests

| Artificial Intelligence | Engineering & Research |
| :--- | :--- |
| Generative AI and LLMs | Scientific Machine Learning |
| Multimodal RAG | Computational Biology |
| Deep Learning | Digital Signal Processing |
| Computer Vision | Seismic Signal Analysis |
| Explainable AI | Embedded Systems |
| Neural Network Optimization | Edge AI |
| Information Retrieval | Control Systems |
| Efficient AI Inference | Research and Innovation |

<details>
<summary><b>Currently Exploring</b></summary>

<br>

- Production-oriented AI engineering
- Scalable LLM applications
- Efficient inference and model compression
- Advanced retrieval architectures
- Multimodal deep learning
- Edge deployment of neural networks
- Reliable and efficient AI systems

</details>

---

## Portfolio Website

This repository contains the source code for my personal portfolio website.

The website is intended to serve as a centralized platform for showcasing my academic background, AI/ML projects, research, technical expertise and professional experience.

### Website Technology Stack

<div align="center">

<img src="https://skillicons.dev/icons?i=html,css,js,git,github,vscode&theme=dark"/>

</div>

### Project Structure

```text
udaykr-portfolio/
│
├── css/
│   └── Website stylesheets
│
├── js/
│   └── JavaScript files
│
├── index.html
└── README.md
```

### Run Locally

Clone the repository:

```bash
git clone https://github.com/Uday-Kumar193/udaykr-portfolio.git
cd udaykr-portfolio
```

Open `index.html` in your browser or use a local HTTP server:

```bash
python -m http.server 8000
```

Visit:

```text
http://localhost:8000
```

### Deployment

The website can be deployed using GitHub Pages.

1. Navigate to repository Settings.
2. Select Pages.
3. Choose Deploy from a branch.
4. Select the main branch and root directory.
5. Save the configuration.

Expected deployment URL:

https://uday-kumar193.github.io/udaykr-portfolio/

---

## GitHub Activity

<div align="center">

<img width="48%" src="https://github-readme-stats.vercel.app/api?username=Uday-Kumar193&show_icons=true&theme=tokyonight&hide_border=true&title_color=24B8C4&icon_color=24B8C4" alt="GitHub Statistics"/>

<img width="42%" src="https://github-readme-stats.vercel.app/api/top-langs/?username=Uday-Kumar193&layout=compact&theme=tokyonight&hide_border=true&title_color=24B8C4" alt="Top Languages"/>

<br><br>

<img width="75%" src="https://streak-stats.demolab.com?user=Uday-Kumar193&theme=tokyonight&hide_border=true&ring=24B8C4&fire=24B8C4" alt="GitHub Streak"/>

<br><br>

<img width="100%" src="https://github-readme-activity-graph.vercel.app/graph?username=Uday-Kumar193&bg_color=1A1B26&color=9AAFCB&line=24B8C4&point=FFFFFF&area=true&hide_border=true"/>

<sub>GitHub statistics are dynamically generated by external services.</sub>

</div>

---

## Beyond Engineering

- **Languages:** English and Hindi — Professional proficiency.
- **Sports:** Cricket and badminton.
- **Interests:** Chess, technology and scientific research.
- **Community:** Dakshana Foundation volunteering.

---

## Contact

<div align="center">

### Let's Build Something Meaningful Together

I am interested in opportunities involving AI engineering, machine learning, generative AI, software development and scientific research.

![Open to Work](https://img.shields.io/badge/Open_To-AI%2FML_%26_Graduate_Roles-168C9E?style=for-the-badge)

<br><br>

<a href="https://www.linkedin.com/in/uday-kumar-2ba366291/">
<img src="https://img.shields.io/badge/LinkedIn-Let's_Connect-0077B5?style=for-the-badge&logo=linkedin&logoColor=white"/>
</a>

<a href="mailto:uday_b230594ec@nitc.ac.in">
<img src="https://img.shields.io/badge/Email-Get_In_Touch-D14836?style=for-the-badge&logo=gmail&logoColor=white"/>
</a>

<a href="https://github.com/Uday-Kumar193">
<img src="https://img.shields.io/badge/GitHub-Explore_My_Work-181717?style=for-the-badge&logo=github&logoColor=white"/>
</a>

<br><br>

**Email:** uday_b230594ec@nitc.ac.in

**Location:** Kozhikode, Kerala, India

---

### Learn. Build. Optimize. Innovate.

*Transforming research and engineering concepts into practical, intelligent solutions.*

**Designed and Developed by Uday Kumar**

**National Institute of Technology Calicut**

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:168C9E,50:123B56,100:0D1117&height=130&section=footer" width="100%"/>

</div>
