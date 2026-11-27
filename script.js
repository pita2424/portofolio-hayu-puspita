/* ==========================================================================
   Digital CV & Personal Portfolio — Interactive Behavior & PDF CV Generator
   Author: Hayu Puspita Ningsih
   ========================================================================== */

(() => {
  "use strict";

  const root = document.documentElement;
  const navbar = document.getElementById("top");
  const navLinksContainer = document.getElementById("navLinks");
  const navLinks = document.querySelectorAll(".nav-link");
  const menuToggle = document.getElementById("menuToggle");
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const toastEl = document.getElementById("toast");

  const projectModal = document.getElementById("projectModal");
  const closeProjectModal = document.getElementById("closeProjectModal");
  const modalProjectTag = document.getElementById("modalProjectTag");
  const modalProjectTitle = document.getElementById("modalProjectTitle");
  const modalProjectDesc = document.getElementById("modalProjectDesc");
  const modalProjectList = document.getElementById("modalProjectList");
  const modalProjectTech = document.getElementById("modalProjectTech");

  const contactModal = document.getElementById("contactModal");
  const openContactModal = document.getElementById("openContactModal");
  const closeContactModal = document.getElementById("closeContactModal");
  const contactForm = document.getElementById("contactForm");
  const copyEmailBtn = document.getElementById("copyEmailBtn");

  const currentYearEl = document.getElementById("currentYear");
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     Toast Notification Helper
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 3000);
  }

  /* ------------------------------------------------------------------------
     Dark & Light Mode Toggle
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeIcon) {
      themeIcon.className = theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
    }
    try {
      localStorage.setItem("hayu-cv-theme", theme);
    } catch (_) {
      // Ignore storage errors in restricted environments
    }
  }

  const savedTheme = (() => {
    try {
      return localStorage.getItem("hayu-cv-theme");
    } catch (_) {
      return null;
    }
  })();

  const preferredDark =
    window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme || (preferredDark ? "dark" : "light"));

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      showToast(next === "dark" ? "Dark mode enabled" : "Light mode enabled");
    });
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  function setMenuOpen(isOpen) {
    if (!navLinksContainer || !menuToggle) return;
    navLinksContainer.classList.toggle("open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    const icon = menuToggle.querySelector("i");
    if (icon) {
      icon.className = isOpen ? "fa-solid fa-xmark" : "fa-solid fa-bars";
    }
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinksContainer.classList.contains("open");
      setMenuOpen(!isOpen);
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  document.addEventListener("click", (event) => {
    if (
      navLinksContainer &&
      navLinksContainer.classList.contains("open") &&
      !navLinksContainer.contains(event.target) &&
      menuToggle &&
      !menuToggle.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });

  /* ------------------------------------------------------------------------
     Sticky Navbar Shadow & Active Link Scroll Spy
     ------------------------------------------------------------------------ */
  const trackedSections = ["about", "experience", "skills", "organizations", "projects", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function updateScrollState() {
    if (navbar) {
      navbar.classList.toggle("scrolled", window.scrollY > 12);
    }

    const scrollMarker = window.scrollY + 140;
    let activeId = trackedSections[0]?.id || "about";

    for (const section of trackedSections) {
      if (section.offsetTop <= scrollMarker) {
        activeId = section.id;
      }
    }

    navLinks.forEach((link) => {
      const targetId = link.getAttribute("href")?.replace("#", "");
      link.classList.toggle("active", targetId === activeId);
    });
  }

  window.addEventListener("scroll", updateScrollState, { passive: true });
  updateScrollState();

  /* ------------------------------------------------------------------------
     Scroll Reveal & Animated Skill Progress Bars
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll(".reveal");
  const progressBars = document.querySelectorAll(".progress-fill");

  function animateSkillBar(bar) {
    const target = bar.getAttribute("data-progress");
    if (target) {
      bar.style.width = `${target}%`;
    }
  }

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            entry.target.querySelectorAll(".progress-fill").forEach(animateSkillBar);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    revealItems.forEach((item) => revealObserver.observe(item));

    const skillObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateSkillBar(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );

    progressBars.forEach((bar) => skillObserver.observe(bar));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    progressBars.forEach(animateSkillBar);
  }

  /* ------------------------------------------------------------------------
     Project Portfolio Modal
     ------------------------------------------------------------------------ */
  const projectCatalog = {
    portfolio: {
      tag: "Web Design & Frontend",
      title: "Personal Portfolio Website",
      desc: "A clean, modern digital CV and personal branding platform engineered to highlight academic background, internship experience, technical competencies, and campus leadership.",
      highlights: [
        "Responsive two-column Digital CV layout adapting seamlessly from desktop to mobile.",
        "Dual Light and Dark color modes with saved user preference.",
        "Animated skill progress bars, smooth scroll spy navigation, and direct PDF CV download."
      ],
      tech: ["HTML5", "CSS3", "JavaScript", "Poppins", "Font Awesome"]
    },
    database: {
      tag: "Information System",
      title: "Student Database Management System",
      desc: "An academic record management system concept built to streamline student registration, course enrollment, grade reporting, and structured relational database queries.",
      highlights: [
        "Normalized SQL table schema for students, courses, and academic scores.",
        "Fast search, filter, and CRUD management workflows with input validation.",
        "Clean tabular dashboard layout designed for clarity and administrative efficiency."
      ],
      tech: ["SQL", "Database Design", "Java / Python", "UI/UX Wireframing"]
    },
    "ai-assistant": {
      tag: "AI Concept & UI/UX",
      title: "AI-Based Learning Assistant Concept",
      desc: "A smart educational companion concept helping Informatics students organize lecture notes, generate practice quizzes, and plan personalized coding study schedules.",
      highlights: [
        "Modular prompt-driven study assistant workflow tailored for programming topics.",
        "Interactive topic roadmap and progress feedback interface.",
        "Minimalist, distraction-free UI focused on student readability and engagement."
      ],
      tech: ["Python", "UI/UX Design", "Prompt Engineering", "Prototyping"]
    }
  };

  function openModal(overlay) {
    if (!overlay) return;
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal(overlay) {
    if (!overlay) return;
    overlay.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".project-detail-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-project");
      const data = projectCatalog[key];
      if (!data) return;

      modalProjectTag.textContent = data.tag;
      modalProjectTitle.textContent = data.title;
      modalProjectDesc.textContent = data.desc;

      modalProjectList.innerHTML = "";
      data.highlights.forEach((point) => {
        const li = document.createElement("li");
        li.textContent = point;
        modalProjectList.appendChild(li);
      });

      modalProjectTech.innerHTML = "";
      data.tech.forEach((item) => {
        const span = document.createElement("span");
        span.textContent = item;
        modalProjectTech.appendChild(span);
      });

      openModal(projectModal);
    });
  });

  if (closeProjectModal) {
    closeProjectModal.addEventListener("click", () => closeModal(projectModal));
  }
  if (projectModal) {
    projectModal.addEventListener("click", (e) => {
      if (e.target === projectModal) closeModal(projectModal);
    });
  }

  /* ------------------------------------------------------------------------
     Contact Modal & Email Copy
     ------------------------------------------------------------------------ */
  if (openContactModal) {
    openContactModal.addEventListener("click", () => openModal(contactModal));
  }
  if (closeContactModal) {
    closeContactModal.addEventListener("click", () => closeModal(contactModal));
  }
  if (contactModal) {
    contactModal.addEventListener("click", (e) => {
      if (e.target === contactModal) closeModal(contactModal);
    });
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("senderName")?.value.trim() || "";
      const email = document.getElementById("senderEmail")?.value.trim() || "";
      const message = document.getElementById("senderMessage")?.value.trim() || "";

      if (!name || !email || !message) {
        showToast("Please complete all required fields.");
        return;
      }

      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
      const mailtoUrl = `mailto:puspitaningsihhayu@gmail.com?subject=${subject}&body=${body}`;

      window.location.href = mailtoUrl;
      contactForm.reset();
      closeModal(contactModal);
      showToast("Opening your email client to send the message!");
    });
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = "puspitaningsihhayu@gmail.com";
      try {
        await navigator.clipboard.writeText(email);
        showToast("Email copied: puspitaningsihhayu@gmail.com");
      } catch (_) {
        const tempInput = document.createElement("input");
        tempInput.value = email;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
        showToast("Email copied: puspitaningsihhayu@gmail.com");
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal(projectModal);
      closeModal(contactModal);
      setMenuOpen(false);
    }
  });

  /* ------------------------------------------------------------------------
     Pure-JS Valid A4 PDF CV Generator (Zero External Dependencies)
     ------------------------------------------------------------------------ */
  function escapePdfText(text) {
    return String(text)
      .replace(/[^\x20-\x7E]/g, "-")
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)");
  }

  function wrapLines(text, maxChars) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let current = "";
    for (const word of words) {
      if ((current + " " + word).trim().length <= maxChars) {
        current = (current + " " + word).trim();
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function buildCvPdfBlob() {
    const cmds = [];
    const pageW = 595.28;
    const pageH = 841.89;
    const marginX = 46;
    const contentW = pageW - marginX * 2;
    let y = pageH - 46;

    // Header Navy Banner
    cmds.push("0.043 0.145 0.271 rg");
    cmds.push(`0 ${pageH - 118} ${pageW} 118 re f`);
    // Light Blue Accent Strip
    cmds.push("0.055 0.647 0.914 rg");
    cmds.push(`0 ${pageH - 123} ${pageW} 5 re f`);

    // Header Text (White)
    cmds.push("BT /F2 21 Tf 1 1 1 rg");
    cmds.push(`1 0 0 1 ${marginX} ${pageH - 48} Tm (${escapePdfText("HAYU PUSPITA NINGSIH")}) Tj ET`);

    cmds.push("BT /F1 10.5 Tf 0.729 0.902 0.992 rg");
    cmds.push(
      `1 0 0 1 ${marginX} ${pageH - 68} Tm (${escapePdfText(
        "IT Student  |  Software Engineering Technology / Informatics  |  NIM: B25025"
      )}) Tj ET`
    );

    cmds.push("BT /F1 9.2 Tf 0.88 0.95 1 rg");
    cmds.push(
      `1 0 0 1 ${marginX} ${pageH - 88} Tm (${escapePdfText(
        "Ponorogo, East Java  |  Politeknik Indonusa Surakarta  |  puspitaningsihhayu@gmail.com"
      )}) Tj ET`
    );

    y = pageH - 146;

    function drawSectionTitle(title) {
      y -= 6;
      cmds.push("0.055 0.647 0.914 rg");
      cmds.push(`${marginX} ${y - 3} 4 ${13} re f`);
      cmds.push("BT /F2 11.5 Tf 0.043 0.145 0.271 rg");
      cmds.push(`1 0 0 1 ${marginX + 10} ${y} Tm (${escapePdfText(title)}) Tj ET`);
      cmds.push("0.82 0.89 0.96 RG 0.7 w");
      cmds.push(`${marginX} ${y - 7} m ${marginX + contentW} ${y - 7} l S`);
      y -= 22;
    }

    function drawParagraph(text, fontSize = 9.3, isBold = false, indent = 0) {
      const maxChars = Math.floor((contentW - indent) / (fontSize * 0.51));
      const lines = wrapLines(text, maxChars);
      const font = isBold ? "/F2" : "/F1";
      const color = isBold ? "0.059 0.090 0.165 rg" : "0.278 0.333 0.412 rg";
      for (const line of lines) {
        cmds.push(`BT ${font} ${fontSize} Tf ${color}`);
        cmds.push(`1 0 0 1 ${marginX + indent} ${y} Tm (${escapePdfText(line)}) Tj ET`);
        y -= fontSize + 4;
      }
    }

    drawSectionTitle("PROFILE SUMMARY");
    drawParagraph(
      "An enthusiastic Informatics student with an interest in software development, information technology, and digital innovation. Passionate about learning new technologies, developing skills, and creating meaningful digital solutions. Creative, communicative, responsible, and driven by continuous growth."
    );
    y -= 4;

    drawSectionTitle("EDUCATION");
    drawParagraph("Politeknik Indonusa Surakarta  -  Software Engineering Technology / Informatics (NIM: B25025)", 9.5, true);
    drawParagraph("Focus: Programming fundamentals, web development, relational databases, and UI/UX principles.", 9.1, false, 8);
    y -= 2;
    drawParagraph("SMKN 1 Badegan  -  Vocational High School (Average Score: 90.50)", 9.5, true);
    drawParagraph("Graduated with strong academic excellence (90.50 / 100) and practical technical discipline.", 9.1, false, 8);
    y -= 4;

    drawSectionTitle("WORK EXPERIENCE");
    drawParagraph("Software Development Intern  -  Software / Application Development Company", 9.5, true);
    drawParagraph("- Learned real-world software engineering processes across the Software Development Lifecycle (SDLC).", 9.1, false, 8);
    drawParagraph("- Collaborated with developers and designers on application implementation, testing, and documentation.", 9.1, false, 8);
    y -= 4;

    drawSectionTitle("TRAINING & CERTIFICATIONS");
    drawParagraph("- Software Development Training - Coursera: Core software development principles and coding practices.", 9.2);
    drawParagraph("- Computer Hardware Training - Cisco: Hardware architecture, assembly, diagnostics, and maintenance.", 9.2);
    y -= 4;

    drawSectionTitle("TECHNICAL & SOFT SKILLS");
    drawParagraph(
      "Technical: HTML & CSS (90%), Microsoft Office (92%), Computer Hardware (86%), UI/UX Design (85%), Database Management / SQL (84%), JavaScript (82%), Python (80%), Java Programming (78%).",
      9.1
    );
    drawParagraph(
      "Soft Skills: Communication, Teamwork, Problem Solving, Creativity, Time Management, Adaptability.",
      9.1
    );
    y -= 4;

    drawSectionTitle("ORGANIZATION & ACTIVITIES");
    drawParagraph("- HIMA PROTEKSA - PDD Division (Publication, Decoration & Documentation)", 9.1);
    drawParagraph("- Event Committee - Media and Documentation", 9.1);
    drawParagraph("- Seminar and Technology Event Organizer", 9.1);
    y -= 4;

    drawSectionTitle("PROJECT PORTFOLIO");
    drawParagraph("- Personal Portfolio Website: Responsive HTML/CSS/JS digital CV with Light/Dark mode & PDF export.", 9.1);
    drawParagraph("- Student Database Management System: Structured academic CRUD and SQL management concept.", 9.1);
    drawParagraph("- AI-Based Learning Assistant Concept: Intelligent study companion & roadmap interface for IT students.", 9.1);

    const streamContent = cmds.join("\n");
    const encoder = new TextEncoder();
    const streamBytes = encoder.encode(streamContent);

    const objects = [
      "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
      "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
      `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
      "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
      "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
      `6 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`
    ];

    let pdfStr = "%PDF-1.4\n";
    const offsets = [0];
    for (const obj of objects) {
      offsets.push(encoder.encode(pdfStr).length);
      pdfStr += obj;
    }

    const xrefOffset = encoder.encode(pdfStr).length;
    pdfStr += `xref\n0 ${objects.length + 1}\n`;
    pdfStr += "0000000000 65535 f \n";
    for (let i = 1; i <= objects.length; i++) {
      pdfStr += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
    }
    pdfStr += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

    return new Blob([pdfStr], { type: "application/pdf" });
  }

  function downloadCvPdf() {
    const blob = buildCvPdfBlob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "CV_Hayu_Puspita_Ningsih.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("CV downloaded as CV_Hayu_Puspita_Ningsih.pdf");
  }

  document.querySelectorAll(".download-cv-trigger").forEach((btn) => {
    btn.addEventListener("click", downloadCvPdf);
  });
})();

