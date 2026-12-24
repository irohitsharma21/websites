# OWNER: facts the showcase may state about Rohit Sharma

Source: https://rohit-sharma-ai.vercel.app/ read in Chrome on 2026-12-25 (page text, link targets, and the static HTML). Parts A–E come from the hero, the contact section ("World 13") and the experience section ("World 11"). Part F comes from other sections of the same site and is kept separate. Nothing here comes from anywhere else.

**Standing rule:** the employer is never named. Wherever the site names it, this file says "a voice AI company". The role is always written as: **founding AI engineer at a voice AI company**.

## A. Identity (hero and contact section)

| Fact | As stated on the site | Where |
|---|---|---|
| Name | Rohit Sharma | hero, contact |
| Title | AI Engineer | hero, contact, page title ("Rohit Sharma · AI Engineer") |
| Focus line | Generative AI · Voice Systems · Real-Time AI | hero |
| One-line statement | Building intelligent systems that see, hear, reason and act. | contact |
| Location | Noida, India | contact footer: "© 2026 Rohit Sharma · Noida, India" |
| Current role | founding AI engineer at a voice AI company, Noida, Mar 2025 – Present | experience ("Current role") |

## B. Contact details (contact section, copied character for character)

| Channel | Text shown | Link target on the site | Status |
|---|---|---|---|
| Email | `rohitqwer0@gmail.com` | `mailto:rohitqwer0@gmail.com` | Confirmed: visible text, link and static HTML agree |
| Phone | `+91 8439381549` | `tel:+918439381549` | Confirmed as the site states it (row label "04 · PHONE") |
| LinkedIn | `linkedin.com/in/irohitsharma21` | `https://linkedin.com/in/irohitsharma21` | Confirmed on the site; destination page not opened |
| GitHub | `github.com/irohitsharma21` | `https://github.com/irohitsharma21` | Confirmed on the site; destination page not opened |
| This site | — | `https://rohit-sharma-ai.vercel.app/` | Confirmed (canonical URL) |
| WhatsApp | not on the site | none | **UNCONFIRMED** |

- Email: the character before `@` is the digit zero (`0`), not the letter O. Local part: r-o-h-i-t-q-w-e-r-zero.
- Phone: shown with one space after `+91`; the link has no space.
- **WhatsApp is UNCONFIRMED.** The site lists the number only as "Phone" and never mentions WhatsApp. The showcase needs WhatsApp buttons, so the owner must confirm that this number is on WhatsApp. If he does, the link form would be `https://wa.me/918439381549`. That URL is derived from the phone number; it does not appear on the site.
- No other contact channel (X, Instagram, address, calendar link) appears on the site.

## C. Experience (experience section)

Section heading: "Production." Lead line: "Model optimisation, infrastructure and deployment for real-time voice AI, running in production."

Role: founding AI engineer at a voice AI company · Noida · Mar 2025 – Present.

The six points, verbatim (none of them names the employer):

1. Architected and deployed a production-grade Voice AI Agent along with scalable FastAPI backend infrastructure.
2. Fine-tuned the TTS model for high-fidelity, emotionally expressive speech generation with controllable prosody.
3. Increased concurrent real-time TTS throughput by 30x while reducing TTFB to under 300 ms.
4. Built a scalable multilingual speech dataset preparation pipeline for TTS model fine-tuning.
5. Developed low-latency AI pipelines integrating LLMs, STT, TTS, tool calling, and enterprise business workflows.
6. Deployed, monitored, and maintained production AI services on AWS/GCP using Docker, Prometheus & Grafana.

The same section also shows five stage captions: Build, Optimize, Scale, Deploy, Monitor, each restating one of the points above.

**Numbers in this section** (quote them only with this source):
- "30x" concurrent real-time TTS throughput: experience section, point 3 and the "TTS throughput" tile.
- "under 300 ms" TTFB (time to first byte): experience section, point 3 and the "TTFB" tile.
- Both describe work done at the voice AI company, not freelance work. If used, say so.

**Short factual summary** (built only from the points above):
Rohit is a founding AI engineer at a voice AI company in Noida, in the role since March 2025. He built and deployed a production voice AI agent and its FastAPI backend, fine-tuned a text-to-speech model for expressive speech, built the multilingual speech data pipeline behind it, and connected LLMs, speech-to-text, text-to-speech and tool calling into low-latency pipelines. He deploys and monitors these services on AWS and GCP with Docker, Prometheus and Grafana.

## D. Education (experience section, "Education" line)

Verbatim: "B.Tech CSE · JSS Academy of Technical Education, Noida · expected August 2027 · CGPA 7.93/10"

- Number: CGPA 7.93/10, from the experience section. Graduation is stated as expected (August 2027), not completed.

## E. Skills named in the experience section

Voice AI agents, FastAPI, TTS fine-tuning, speech dataset preparation, LLMs, STT, TTS, tool calling, AWS, GCP, Docker, Prometheus, Grafana.

## F. Stated elsewhere on the same site (outside the contact and experience sections)

Use these only with the section named. Project links were copied from the site; the destination pages were not opened.

**Projects** (the five names also appear on the contact section's map of the site):

| Project | As stated | Links on the site | Section |
|---|---|---|---|
| Siren Eyes | "Multimodal Ambulance Detection & Signal Preemption", 2024 – 2026. "An intersection that sees, hears and locates an ambulance, then decides whether it should get the green." Built with PyTorch, YOLOv8, FastAPI, React, Docker. | `https://github.com/irohitsharma21/siren-eyes` · `https://siren-eyes.onrender.com` | World 03 |
| MeetAI | "Real-Time Meeting Platform with AI Minutes". "A Meet-grade call on LiveKit WebRTC that listens, transcribes, and turns what people commit to into scheduled work." Built with FastAPI, React, LiveKit, Deepgram, LLMs, Qdrant, MongoDB. | `https://github.com/irohitsharma21/meetai` · `https://meetai-beta.vercel.app` | World 04 |
| Continuum | "The voice agent that never starts from zero." "Built for StarForge 2026 · Winner · Track 01 VoxForge". Built with LiveKit, Deepgram nova-3, Qdrant, MongoDB, Rime TTS, Groq / Bedrock / Claude, React. | `https://github.com/irohitsharma21/hack_voice` | World 05 |
| Command Runbook | VS Code extension. "Saves terminal commands with auto-written descriptions, searchable and re-runnable in one click. Open source (MIT)." | `https://github.com/irohitsharma21/command-runbook` · `https://marketplace.visualstudio.com/search?term=Command%20Runbook&target=VSCode` | World 08 |
| ShieldX | "AI Security Operations Center". "College final-year project · research prototype". "All response actions are simulated inside a sandboxed lab." | `https://shieldx-dashboard.vercel.app` | World 09 |

Numbers in the project sections: MeetAI transcription "~1.7 s" streaming latency (World 04). Continuum "12 / 12" scenarios, retrieval "8.1 ms" mean and "10.7 ms" p95, perceived latency "~0.9–1.3 s" (World 05).

**Achievements** ("Signal received.", World 10):
- ICACIS 2026: paper accepted, "Stereo-Aware Multi-Modal Ambulance Detection System".
- StarForge 2026: hackathon winner with Continuum, Track 01 VoxForge, E-Cell, JSSATEN Noida. Prize: INR 20,000.
- GATE 2026: qualified, Computer Science and Information Technology (CS).

**Skills** ("Stack", World 12: "Forty technologies in five ecosystems"):
- Intelligence: LLMs, Machine Learning, Deep Learning, NLP, Computer Vision, Agentic AI, PyTorch, Hugging Face
- Generative AI: RAG, LoRA, PEFT, Fine-Tuning, Tool Calling, MCP, LangChain, Prompt Engineering
- Speech: STT, TTS, SNAC, Prosody Control, LiveKit, Voice Cloning, vLLM, Inference Optimization
- Systems: FastAPI, WebSockets, WebRTC, Redis, MongoDB, Qdrant, Microservices, SIP Telephony
- Infrastructure: AWS, GCP, Docker, Kubernetes, Prometheus, Grafana, CI/CD, Linux
- Programming: Python · C++ · Java · TypeScript · React · SQL
- Core CS: DSA (300+ Problems) · OOP · DBMS · Operating Systems · Computer Networks · System Design ("300+" is from this section)

The five groups are drawn as 3D labels that appear on hover. The Generative AI group and single labels from the other four were seen on screen; the remaining labels were read from the data the page uses to draw them. Programming and Core CS are plain page text.

## Do not use

- **The employer's name.** The site shows it in the experience section (role line and summary header), in the "Voice AI" section (two lines), in the page's meta description and in its no-JavaScript text. Never copy any of those lines. Write "a voice AI company".
- **The title line as the site prints it** ("Founding AI Engineer · <employer>"). Write "founding AI engineer at a voice AI company".
- **Any client of the employer.** The site names none; it says only "enterprise business workflows" (experience, point 5). Do not expand that into named customers, sectors served or a client list.
- **The voice agent as a showcase sample or as freelance work.** The site presents it as work done in the role. The 30x and 300 ms figures belong to that role too.
- **Quotes from the LinkedIn or GitHub profiles.** Linking to them is fine. Their content was not read and may name the employer.
- **WhatsApp**, until the owner confirms the number (see B).
- **Anything not listed in this file.** The page's code also holds a postcode, two course certificates and a one-sentence profile summary that the normal site does not display. They are left out here on purpose; the owner can supply them if wanted.
- **Invented extras**: years of experience, number of projects or clients, testimonials, ratings, awards beyond the three in F. The site states none of these.
