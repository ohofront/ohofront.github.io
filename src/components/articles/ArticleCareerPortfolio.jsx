import "./ArticleCareerPortfolio.scss";
import React, { useEffect, useState } from "react";
import { Bar, Doughnut, Line, Radar } from "react-chartjs-2";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  RadialLinearScale,
  Tooltip,
} from "chart.js";
import Article from "/src/components/wrappers/Article.jsx";
import FaIcon from "/src/components/generic/FaIcon.jsx";
import { capabilities, openSourceContributions, optimizationChart, projects } from "/src/data/portfolioData.js";
import {
  heroThreeLineSummary,
  projectHighlightRules,
  projectThreeLineSummaries,
} from "/src/data/portfolioHighlights.js";
import MetaverseWorld from "/src/components/metaverse/MetaverseWorld.jsx";
import Scrollbar from "smooth-scrollbar";
import { useGlobalState } from "/src/providers/GlobalStateProvider.jsx";

// Register all chart elements for Bar, Doughnut, Line, and Radar charts
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  RadialLinearScale,
  Filler,
  Tooltip,
  Legend
);

function ArticleCareerPortfolio() {
  const [filterType, setFilterType] = useState("all");

  const filteredProjects = filterType === "all"
    ? projects
    : projects.filter((p) => p.type.toLowerCase().includes(filterType.toLowerCase()));

  const chartData = {
    labels: optimizationChart.labels,
    datasets: [
      {
        label: "적용 프로젝트 수",
        data: optimizationChart.values,
        backgroundColor: "rgba(16, 185, 129, 0.75)",
        borderColor: "#10b981",
        borderWidth: 1.5,
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: "y",
    scales: {
      x: {
        beginAtZero: true,
        ticks: { precision: 0, color: "#94a3b8" },
        grid: { color: "rgba(148, 163, 184, 0.12)" },
      },
      y: {
        ticks: { color: "#cbd5e1" },
        grid: { display: false },
      },
    },
    plugins: {
      legend: { labels: { color: "#cbd5e1" } },
      tooltip: {
        callbacks: {
          afterLabel: (context) => optimizationChart.projects[context.dataIndex],
        },
      },
    },
  };

  const { targetProjectId, setTargetProjectId } = useGlobalState() || {};

  const scrollToProject = (id) => {
    if (!id) return;

    // 1. If project was filtered out, reset filter to 'all'
    const proj = projects.find((p) => p.id === id);
    if (proj && filterType !== "all" && !proj.type.toLowerCase().includes(filterType.toLowerCase())) {
      setFilterType("all");
    }

    // 2. Remove body scroll lock if any
    document.body.classList.remove("body-no-scroll");

    // 3. Perform scroll after DOM/state settle
    setTimeout(() => {
      const el = document.getElementById(`project-${id}`);
      if (!el) return;

      // Reset any unintentional horizontal scroll
      if (window.scrollX !== 0) {
        window.scrollTo({ left: 0, top: window.scrollY });
      }

      // Check for smooth-scrollbar instance (used on Desktop Web)
      let scrollbarInstance = null;
      const scrollableEl =
        document.getElementById("scrollable-portfolio") ||
        document.querySelector(".custom-scrollable");

      if (scrollableEl) {
        scrollbarInstance = Scrollbar.get(scrollableEl);
      }
      if (!scrollbarInstance && Scrollbar.getAll && Scrollbar.getAll().length > 0) {
        scrollbarInstance = Scrollbar.getAll()[0];
      }

      if (scrollbarInstance) {
        // Desktop Web: calculate target Y within smooth-scrollbar coordinate system
        const containerRect = scrollbarInstance.containerEl.getBoundingClientRect();
        const elemRect = el.getBoundingClientRect();
        const targetY = scrollbarInstance.offset.y + (elemRect.top - containerRect.top) - 24;

        scrollbarInstance.scrollTo(0, Math.max(0, targetY), 600);
      } else {
        // Mobile / Native Window Scroll
        const fixedNav = document.getElementById("fixed-nav-pills-wrapper");
        const navHeight = fixedNav ? fixedNav.offsetHeight + 18 : 65;
        const rect = el.getBoundingClientRect();
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const targetTop = rect.top + scrollTop - navHeight;

        window.scrollTo({
          top: Math.max(0, targetTop),
          behavior: "smooth",
        });

        if (typeof el.scrollIntoView === "function") {
          try {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          } catch (e) {}
        }
      }

      el.classList.add("highlight-3d");
      setTimeout(() => el.classList.remove("highlight-3d"), 3000);
    }, 80);
  };

  // Automatically scroll to target project when switching from FullMetaverseWorld
  useEffect(() => {
    if (!targetProjectId) return;

    const targetId = targetProjectId;
    if (setTargetProjectId) {
      setTargetProjectId(null);
    }

    // Ensure filter doesn't hide target
    const proj = projects.find((p) => p.id === targetId);
    if (proj && filterType !== "all") {
      setFilterType("all");
    }

    let retries = 20;
    const interval = setInterval(() => {
      const el = document.getElementById(`project-${targetId}`);
      if (el) {
        clearInterval(interval);
        scrollToProject(targetId);
      } else {
        retries -= 1;
        if (retries <= 0) {
          clearInterval(interval);
        }
      }
    }, 80);

    return () => clearInterval(interval);
  }, [targetProjectId]);

  return (
    <Article className="article-career-portfolio 3d-theme">
      {/* 3D Hero Section */}
      <header className="career-hero-3d">
        <div className="hero-floating-elements">
          <div className="floating-orb orb-1" />
          <div className="floating-orb orb-2" />
        </div>

        <div className="hero-content">
          <span className="career-eyebrow-3d">
            <span className="dot-pulse" /> 3D INTERACTIVE PORTFOLIO
          </span>
          <h2 className="hero-title-3d">
            <span className="text-gradient">조영호</span>
            <small className="hero-role-badge">FRONTEND & METAVERSE ARCHITECT</small>
          </h2>
          <p className="hero-desc-3d">
            React/TypeScript와 React Native(Expo)로 <b>모바일 커뮤니티·금융·헬스케어·관제 시스템</b>을 구축하며,
            <br />
            <b>UI 설계 → 상태 관리 → 3D 인터랙션 및 성능 최적화</b>를 엔드-투-엔드로 책임지는 프론트엔드 엔지니어입니다.
          </p>

          <nav className="career-links-3d" aria-label="외부 프로필 및 이력서 다운로드">
            <a
              href="/portfolio.pdf"
              download="조영호_포트폴리오.pdf"
              className="btn-3d download"
              title="이력서/포트폴리오 PDF 다운로드"
            >
              <FaIcon iconName="fa-solid fa-file-arrow-down" /> 이력서/포트폴리오 PDF 다운로드
            </a>
            <button
              type="button"
              onClick={() => scrollToProject(projects[0]?.id)}
              className="btn-3d primary"
            >
              <FaIcon iconName="fa-solid fa-chart-line" /> 핵심 성과 · 프로젝트 바로가기
            </button>
            <a href="https://github.com/ohofront" target="_blank" rel="noreferrer" className="btn-3d secondary">
              <FaIcon iconName="fa-brands fa-github" /> GitHub 프로필
            </a>
            <a href="https://medium.com/@youngho7482" target="_blank" rel="noreferrer" className="btn-3d secondary">
              <FaIcon iconName="fa-solid fa-pen-nib" /> 기술 블로그
            </a>
          </nav>

          {/* 5-Second 3-Line Recruiter Banner */}
          <div className="hero-three-line-banner" aria-label="5초 3줄 핵심 요약">
            <div className="banner-title-row">
              <span className="banner-badge">
                <FaIcon iconName="fa-solid fa-bolt" /> 5초 3줄 요약
              </span>
              <span className="banner-subtitle">긴 설명 없이 바로 확인하는 즉시 전력 역량</span>
            </div>
            <ol className="banner-lines">
              {heroThreeLineSummary.map((line, idx) => (
                <li key={line.tag} style={{ "--line-accent": line.accent }}>
                  <span className="line-num">0{idx + 1}</span>
                  <span className="line-tag">{line.tag}</span>
                  <span className="line-text">
                    <strong>[{line.lead}]</strong> {line.body}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* 30-Second Recruiter Executive Snapshot */}
          <div className="executive-snapshot-3d" aria-label="30초 핵심 성과 요약">
            <div className="snapshot-header">
              <span className="snapshot-pill">
                <FaIcon iconName="fa-solid fa-stopwatch" /> 30초 핵심 성과 요약
              </span>
              <span className="snapshot-caption">즉시 전력 투입 가능한 실무 경력 · 정량적 개선 지표</span>
            </div>
            <div className="snapshot-grid">
              <div className="snapshot-card" style={{ "--snap-color": "#10b981" }}>
                <span className="snap-label">실시간 · 대용량 성능 개선</span>
                <strong className="snap-value">60fps · 91% 단축</strong>
                <p className="snap-desc">UAM 관제 렌더링 180ms→16ms · 10만 건 검색 3.5s→0.3s</p>
              </div>
              <div className="snapshot-card" style={{ "--snap-color": "#38bdf8" }}>
                <span className="snap-label">운영 효율 · 시스템 안정성</span>
                <strong className="snap-value">DB 롤백 0% · 대응 -75%</strong>
                <p className="snap-desc">2,000객실 배치 8.4s→1.1s · 비상 인지 8.5s→2.1s</p>
              </div>
              <div className="snapshot-card" style={{ "--snap-color": "#f97316" }}>
                <span className="snap-label">제품 출시 · 리텐션 성장</span>
                <strong className="snap-value">양대 스토어 · 유지율 +183%</strong>
                <p className="snap-desc">모티피플 주간 유지율 24%→68% · 1인 풀스택 서비스 운영</p>
              </div>
              <div className="snapshot-card" style={{ "--snap-color": "#a855f7" }}>
                <span className="snap-label">대외 검증 · 오픈소스</span>
                <strong className="snap-value">논문 수상 · 해커톤 2관왕</strong>
                <p className="snap-desc">한국항행학회 논문상 · SK플래닛/약학 IT 수상 · AutoRAG PR</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 3D Metaverse World Interactive Showcase */}
      <section className="career-section-3d metaverse-section" aria-labelledby="metaverse-title">
        <div className="section-heading-3d">
          <span className="heading-tag">3D WORLD</span>
          <div>
            <h3 id="metaverse-title">메타버스 프로젝트 월드</h3>
            <p className="heading-sub">
              키보드(WASD / 화살표)와 마우스로 캐릭터를 조작하여 {projects.length}개의 3D 프로젝트 부스를 직접 탐험하세요.
            </p>
          </div>
        </div>

        <MetaverseWorld
          projects={projects}
          onSelectProject={scrollToProject}
        />
      </section>

      {/* Core Capabilities */}
      <section className="career-section-3d" aria-labelledby="capability-title">
        <div className="section-heading-3d">
          <span className="heading-tag">01</span>
          <div>
            <h3 id="capability-title">핵심 역량 (Core Capabilities)</h3>
            <p className="heading-sub">프로덕트 중심의 엔지니어링 역량과 기술 스택</p>
          </div>
        </div>

        <div className="capability-grid-3d">
          {capabilities.map((item) => (
            <TiltCard key={item.title} className="capability-card-3d">
              <div className="card-icon-3d">
                <FaIcon iconName={item.icon} />
              </div>
              <h4>{item.title}</h4>
              <strong className="stack-pill">{item.stack}</strong>
              <ul>
                {item.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* Performance Optimization Section */}
      <section className="career-section-3d" aria-labelledby="performance-title">
        <div className="section-heading-3d">
          <span className="heading-tag">02</span>
          <div>
            <h3 id="performance-title">성능 최적화 & 시각화 경험</h3>
            <p className="heading-sub">실무에서 증명된 데이터 기반 최적화 패턴</p>
          </div>
        </div>

        <div className="optimization-panel-3d">
          <div className="chart-wrap-3d">
            <Bar data={chartData} options={chartOptions} />
          </div>
          <div className="optimization-copy-3d">
            <h4>프로젝트 전반의 최적화 패턴</h4>
            <p>
              메모이제이션, 서버 상태 캐싱, 가상화, Lazy Loading, Debounce와 페이징을 데이터 성격에 맞춰 설계하고 적용했습니다.
            </p>
            <p className="chart-note-3d">
              ※ 각 막대에 마우스를 올리면 해당 기법이 적용된 프로젝트를 확인할 수 있습니다.
            </p>
          </div>
        </div>
      </section>

      {/* Open Source Contribution Section */}
      <section className="career-section-3d" aria-labelledby="opensource-title">
        <div className="section-heading-3d">
          <span className="heading-tag">03</span>
          <div>
            <h3 id="opensource-title">오픈소스 기여 (Open Source Contribution)</h3>
            <p className="heading-sub">글로벌 오픈소스 생태계에 기여한 실질적인 문제 해결 및 코드 개선 경험</p>
          </div>
        </div>

        <div className="project-list-3d">
          {openSourceContributions.map((item) => (
            <OpenSourceCard3D key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Selected Work & Detailed Metrics Section */}
      <section className="career-section-3d" aria-labelledby="project-title">
        <div className="section-heading-3d">
          <span className="heading-tag">04</span>
          <div className="heading-row">
            <div>
              <h3 id="project-title">프로젝트 상세 및 정량적 개선 시각화</h3>
              <p className="heading-sub">
                총 {projects.length}개 프로젝트의 실제 서비스 링크 및 성능/비즈니스 개선 지표를 다양한 그래프로 제공합니다.
              </p>
            </div>

            {/* Filter Pills */}
            <div className="project-filters-3d">
              <button
                className={`filter-pill ${filterType === "all" ? "active" : ""}`}
                onClick={() => setFilterType("all")}
              >
                전체 ({projects.length})
              </button>
              <button
                className={`filter-pill ${filterType === "웹" ? "active" : ""}`}
                onClick={() => setFilterType("웹")}
              >
                웹 서비스
              </button>
              <button
                className={`filter-pill ${filterType === "모바일" ? "active" : ""}`}
                onClick={() => setFilterType("모바일")}
              >
                모바일 앱
              </button>
              <button
                className={`filter-pill ${filterType === "cms" ? "active" : ""}`}
                onClick={() => setFilterType("cms")}
              >
                CMS / 관제
              </button>
            </div>
          </div>
        </div>

        <div className="project-list-3d">
          {filteredProjects.map((project, index) => (
            <ProjectCard3D key={project.id || project.title} project={project} index={index} />
          ))}
        </div>
      </section>
    </Article>
  );
}

// 3D Tilt Card Wrapper Component
function TiltCard({ children, className = "", style = {} }) {
  const cardRef = React.useRef(null);

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -7;
    const rotateY = ((x - centerX) / centerX) * 7;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)";
  };

  return (
    <div
      ref={cardRef}
      className={`tilt-card-wrap ${className}`}
      style={style}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </div>
  );
}

// 3D Open Source Contribution Card
function OpenSourceCard3D({ item }) {
  const accentColor = item.accentColor || "#8b5cf6";

  return (
    <article
      className="career-project-3d career-opensource-card-3d"
      id={`opensource-${item.id}`}
      style={{ "--accent-color": accentColor }}
    >
      <div className="project-index-3d">
        <FaIcon iconName="fa-solid fa-code-pull-request" />
      </div>

      <div className="project-body-3d">
        <div className="project-top-3d">
          <div className="project-title-group">
            <div className="badge-row">
              <span className="project-type-3d">OPEN SOURCE CONTRIBUTION</span>
              <span className="pr-status-badge open">
                <span className="pulse-dot" />
                {item.status}
              </span>
              <span className="repo-badge">
                <FaIcon iconName="fa-brands fa-github" />
                {item.repo}
              </span>
            </div>
            <h4>{item.title}</h4>
          </div>
          <time className="project-period-3d">{item.period}</time>
        </div>

        <p className="project-summary-3d">{item.summary}</p>
        <p className="project-role-3d">
          <b>담당 역할:</b> {item.role}
        </p>

        {/* Links Area */}
        <div className="project-links-3d">
          {item.links?.map((link) => (
            <a
              key={link.label}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="project-link-btn"
            >
              <FaIcon iconName={link.icon} />
              <span>{link.label}</span>
              <FaIcon iconName="fa-solid fa-arrow-up-right-from-square" />
            </a>
          ))}
        </div>

        {/* Impact Highlights Grid */}
        {item.impactMetrics && (
          <div className="metrics-section-3d opensource-metrics-3d">
            <h5 className="metrics-title">
              <FaIcon iconName="fa-solid fa-bolt" /> 핵심 기여 및 개선 영향 (Key Contribution Impact)
            </h5>
            <div className="metrics-grid-3d">
              {item.impactMetrics.map((m) => (
                <div className="metric-card-3d" key={m.label}>
                  <div className="metric-header">
                    <span className="metric-name">{m.label}</span>
                    <span className="metric-tag" style={{ color: m.color, background: `${m.color}20` }}>
                      <FaIcon iconName={m.icon} />
                    </span>
                  </div>
                  <strong className="metric-highlight-val">{m.val}</strong>
                  <p className="metric-desc">{m.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tech Stack Pills */}
        <div className="stack-list-3d">
          {item.stack.map((tech) => (
            <span key={tech} className="tech-chip-3d">
              {tech}
            </span>
          ))}
        </div>

        {/* 5-Second 3-Line Summary Banner above long text */}
        <ProjectThreeLineBanner projectId={item.id} />

        {/* Detailed Problem & Implementation Breakdown */}
        <details className="project-details-toggle" open>
          <summary>
            <span>상세 문제 상황(Problem) 및 기술 해결 내용(What I Did) 확인하기</span>
            <FaIcon iconName="fa-solid fa-chevron-down" />
          </summary>
          <div className="project-details-content">
            <HighlightLegend />
            {/* 직면했던 문제 상황 (Problem Context) */}
            <div className="detail-block challenge-block">
              <h5>
                <FaIcon iconName="fa-solid fa-triangle-exclamation" /> 문제 상황 (Problem Context)
              </h5>
              <ul className="opensource-problem-list">
                {item.problem.map((prob, idx) => (
                  <li key={idx}>
                    <HighlightedText text={prob} projectId={item.id} />
                  </li>
                ))}
              </ul>
            </div>

            {/* 해결 내용 (What I Did) */}
            <div className="detail-block solution-block">
              <h5>
                <FaIcon iconName="fa-solid fa-wrench" /> 해결 내용 및 구현 전략 (What I Did)
              </h5>
              <div className="opensource-solution-items">
                {item.solutions.map((sol, idx) => (
                  <div className="solution-item-box" key={idx}>
                    <div className="sol-header">
                      <span className="sol-num">0{idx + 1}</span>
                      <strong className="sol-title">{sol.title}</strong>
                      <code className="sol-target">{sol.target}</code>
                    </div>
                    <p className="sol-desc">
                      <HighlightedText text={sol.desc} projectId={item.id} />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </details>
      </div>
    </article>
  );
}

// 3D Project Card with Dynamic Visualizations
function ProjectCard3D({ project, index }) {
  const accentColor = project.metaverseZone?.color || "#10b981";

  return (
    <article
      className="career-project-3d"
      id={`project-${project.id}`}
      style={{ "--accent-color": accentColor }}
    >
      <div className="project-index-3d">{String(index + 1).padStart(2, "0")}</div>

      <div className="project-body-3d">
        <div className="project-top-3d">
          <div className="project-title-group">
            <div className="badge-row">
              <span className="project-type-3d">{project.type}</span>
              {project.statusNote && <span className="status-note-3d">{project.statusNote}</span>}
            </div>
            <h4>{project.title}</h4>
          </div>
          <time className="project-period-3d">{project.period}</time>
        </div>

        <p className="project-summary-3d">{project.summary}</p>
        <p className="project-role-3d">
          <b>담당 역할:</b> {project.role}
        </p>

        {/* Team Context & Collaboration Scope */}
        {project.teamContext && (
          <div className="project-team-context-3d">
            <FaIcon iconName="fa-solid fa-people-group" />
            <span><b>팀 구성 및 협업 맥락:</b> {project.teamContext}</span>
          </div>
        )}

        {/* Links Area */}
        <div className="project-links-3d">
          {project.links?.map((link) => (
            <a
              key={link.label}
              href={link.disabled ? undefined : link.url}
              target="_blank"
              rel="noreferrer"
              className={`project-link-btn ${link.disabled ? "disabled" : ""}`}
            >
              <FaIcon iconName={link.icon} />
              <span>{link.label}</span>
              {!link.disabled && <FaIcon iconName="fa-solid fa-arrow-up-right-from-square" />}
            </a>
          ))}
        </div>

        {/* Quantitative Metrics Visualization Grid */}
        {project.metrics && (
          <div className="metrics-section-3d">
            <h5 className="metrics-title">
              <FaIcon iconName="fa-solid fa-chart-line" /> 핵심 개선 수치 (Quantified Impact)
            </h5>
            <div className="metrics-grid-3d">
              {project.metrics.map((m) => (
                <div className="metric-card-3d" key={m.label}>
                  <div className="metric-header">
                    <span className="metric-name">{m.label}</span>
                    <span className="metric-tag">{m.change}</span>
                  </div>
                  <div className="metric-comparison">
                    <span className="val-before">{m.before}</span>
                    <FaIcon iconName="fa-solid fa-arrow-right-long" />
                    <span className="val-after">{m.after}</span>
                  </div>
                  <p className="metric-desc">{m.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Individual Project Chart Visualization */}
        {project.chart && (
          <div className="project-chart-box-3d">
            <div className="chart-header">
              <span className="chart-tag">VISUAL ANALYSIS</span>
              <h5>{project.chart.title}</h5>
            </div>
            <div className={`chart-canvas-wrapper ${project.chart.type}`}>
              {project.chart.type === "bar" && (
                <Bar
                  data={project.chart.data}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { labels: { color: "#cbd5e1", font: { size: 11 } } },
                    },
                    scales: {
                      x: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.06)" } },
                      y: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.06)" } },
                    },
                  }}
                />
              )}
              {project.chart.type === "doughnut" && (
                <Doughnut
                  data={project.chart.data}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { position: "right", labels: { color: "#cbd5e1", font: { size: 11 } } },
                    },
                  }}
                />
              )}
              {project.chart.type === "radar" && (
                <Radar
                  data={project.chart.data}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                      r: {
                        angleLines: { color: "rgba(255,255,255,0.1)" },
                        grid: { color: "rgba(255,255,255,0.08)" },
                        pointLabels: { color: "#cbd5e1", font: { size: 11 } },
                        ticks: { display: false, maxTicksLimit: 5 },
                      },
                    },
                    plugins: {
                      legend: { labels: { color: "#cbd5e1" } },
                    },
                  }}
                />
              )}
              {project.chart.type === "line" && (
                <Line
                  data={project.chart.data}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { labels: { color: "#cbd5e1", font: { size: 11 } } },
                    },
                    scales: {
                      x: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.06)" } },
                      y: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.06)" } },
                    },
                  }}
                />
              )}
            </div>
          </div>
        )}

        {/* Tech Stack Pills */}
        <div className="stack-list-3d">
          {project.stack.map((tech) => (
            <span key={tech} className="tech-chip-3d">
              {tech}
            </span>
          ))}
        </div>

        {/* 5-Second 3-Line Summary Banner above long text */}
        <ProjectThreeLineBanner projectId={project.id} />

        {/* Expandable Process & Problem Solving */}
        <details className="project-details-toggle">
          <summary>
            <span>진짜 일하는 이야기 & 의사결정 과정 확인하기 (막혔던 순간, 판단 이유, 배운 점)</span>
            <FaIcon iconName="fa-solid fa-chevron-down" />
          </summary>
          <div className="project-details-content">
            <HighlightLegend />

            {/* Tier 1: 핵심 문제 해결 및 의사결정 스토리 */}
            {/* 1. 완벽한 서사보다 막혔던 순간 */}
            {project.unexpectedMoment && (
              <div className="detail-block unexpected-block">
                <h5>
                  <FaIcon iconName="fa-solid fa-triangle-exclamation" /> 가장 예상과 달랐던 순간 (막혔던 순간)
                </h5>
                <p className="narrative-text">
                  <HighlightedText text={project.unexpectedMoment} projectId={project.id} />
                </p>
              </div>
            )}

            {/* 2. 결과물보다 판단 (고르지 않은 대안과 이유) */}
            {project.decision && (
              <div className="detail-block decision-block">
                <h5>
                  <FaIcon iconName="fa-solid fa-scale-balanced" /> 결과물보다 판단 (의사결정과 포기한 대안)
                </h5>
                <div className="decision-grid">
                  <div className="decision-item unselected">
                    <span className="decision-badge badge-unselected">
                      <FaIcon iconName="fa-solid fa-xmark" /> 고르지 않은 대안
                    </span>
                    <p>
                      <HighlightedText text={project.decision.unselected} projectId={project.id} />
                    </p>
                  </div>
                  <div className="decision-item selected">
                    <span className="decision-badge badge-selected">
                      <FaIcon iconName="fa-solid fa-check" /> 선택한 방향 & 그 이유
                    </span>
                    <p>
                      <HighlightedText text={project.decision.selectedReason} projectId={project.id} />
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 3. 혼자가 아니라 함께 만든 장면 */}
            {project.collaborationStory && (
              <div className="detail-block collaboration-block">
                <h5>
                  <FaIcon iconName="fa-solid fa-handshake-simple" /> 함께 만든 장면 (이견 조율 & 내 생각이 바뀐 순간)
                </h5>
                <p className="narrative-text">
                  <HighlightedText text={project.collaborationStory} projectId={project.id} />
                </p>
              </div>
            )}

            {/* 4. 실패 다음 줄이 더 중요해요 (배움과 일하는 방식의 변화) */}
            {project.retrospective && (
              <div className="detail-block retrospective-block">
                <h5>
                  <FaIcon iconName="fa-solid fa-arrow-trend-up" /> 실패 다음 줄 (배움과 달라진 일하는 방식)
                </h5>
                <blockquote className="retrospective-quote">
                  <FaIcon iconName="fa-solid fa-quote-left" />
                  <span>
                    <HighlightedText text={project.retrospective} projectId={project.id} />
                  </span>
                </blockquote>
              </div>
            )}

            {/* Tier 2: 참고용 상세 기술 명세 */}
            <div className="detail-tier-divider">
              <span>상세 기술 명세 · 구현 과정 및 인사이트</span>
            </div>

            {/* 5. 기술적 도전 및 해결 전략 */}
            {project.challenge && (
              <div className="detail-block detail-secondary challenge-block">
                <h5>
                  <FaIcon iconName="fa-solid fa-bug" /> 직면했던 기술적 문제
                </h5>
                <p>
                  <HighlightedText text={project.challenge} projectId={project.id} />
                </p>
              </div>
            )}
            {project.solution && (
              <div className="detail-block detail-secondary solution-block">
                <h5>
                  <FaIcon iconName="fa-solid fa-lightbulb" /> 기술 해결 전략 및 구현
                </h5>
                <p>
                  <HighlightedText text={project.solution} projectId={project.id} />
                </p>
              </div>
            )}

            {/* 6. 진행 과정 & 주요 기능 */}
            <DetailSection
              title="상세 진행 과정"
              items={project.process}
              icon="fa-solid fa-list-check"
              className="detail-secondary"
              projectId={project.id}
            />
            <DetailSection
              title="주요 기능"
              items={project.features}
              icon="fa-solid fa-wand-magic-sparkles"
              className="detail-secondary"
              projectId={project.id}
            />

            {/* 7. 핵심 인사이트 & 시사점 */}
            <DetailSection
              title="핵심 인사이트 & 시사점"
              items={project.insights}
              icon="fa-solid fa-star"
              className="detail-secondary insight-block"
              projectId={project.id}
            />
          </div>
        </details>
      </div>
    </article>
  );
}

// 5초 핵심 요약 3줄 배너 (긴 텍스트 바로 위에 배치)
function ProjectThreeLineBanner({ projectId }) {
  const lines = projectThreeLineSummaries[projectId];
  if (!lines || lines.length === 0) return null;

  return (
    <div className="project-three-line-banner" aria-label="프로젝트 5초 3줄 요약">
      <div className="three-line-header">
        <span className="three-line-pill">
          <FaIcon iconName="fa-solid fa-bolt" /> 5초 요약 · 핵심 3줄
        </span>
        <span className="three-line-hint">기여도 → 문제 해결 → 정량 성과</span>
      </div>
      <ul className="three-line-list">
        {lines.map((line) => (
          <li key={line.label} style={{ "--item-accent": line.accent }}>
            <span className="three-line-label">{line.label}</span>
            <span className="three-line-text">{line.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// 하이라이트 색상 범례
function HighlightLegend() {
  return (
    <div className="highlight-legend" aria-hidden="true">
      <span className="legend-item">
        <span className="hl-pain">문제 상황</span>
      </span>
      <span className="legend-item">
        <strong className="hl-tech">기술 해결</strong>
      </span>
      <span className="legend-item">
        <strong className="hl-owner">주도 기여</strong>
      </span>
      <span className="legend-item">
        <mark className="hl-impact">핵심 성과</mark>
      </span>
    </div>
  );
}

// 원문 텍스트를 수정하지 않고 키워드만 시각적으로 계층화하는 하이라이터
function HighlightedText({ text, projectId }) {
  if (!text || typeof text !== "string") return text;

  const rules = projectHighlightRules[projectId];
  if (!rules) return text;

  const entries = [];
  const pushRules = (phrases, type) => {
    if (!phrases) return;
    phrases.forEach((phrase) => {
      if (phrase) entries.push({ phrase, type });
    });
  };

  pushRules(rules.impact, "impact");
  pushRules(rules.owner, "owner");
  pushRules(rules.tech, "tech");
  pushRules(rules.pain, "pain");

  if (entries.length === 0) return text;

  // 긴 구절을 우선 매칭해 부분 중첩 방지
  entries.sort((a, b) => b.phrase.length - a.phrase.length);

  const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(${entries.map((e) => escapeRegExp(e.phrase)).join("|")})`, "g");
  const typeByPhrase = new Map(entries.map((e) => [e.phrase, e.type]));

  const parts = text.split(pattern);

  return parts.map((part, idx) => {
    const type = typeByPhrase.get(part);
    if (!type) return <React.Fragment key={idx}>{part}</React.Fragment>;
    if (type === "impact") {
      return (
        <mark key={idx} className="hl-impact">
          {part}
        </mark>
      );
    }
    if (type === "tech") {
      return (
        <strong key={idx} className="hl-tech">
          {part}
        </strong>
      );
    }
    if (type === "owner") {
      return (
        <strong key={idx} className="hl-owner">
          {part}
        </strong>
      );
    }
    return (
      <span key={idx} className="hl-pain">
        {part}
      </span>
    );
  });
}

function DetailSection({ title, items, icon, className = "", projectId }) {
  if (!items || items.length === 0) return null;
  return (
    <div className={`detail-block ${className}`.trim()}>
      <h5>
        {icon && <FaIcon iconName={icon} />} {title}
      </h5>
      <ul>
        {items.map((item) => (
          <li key={item}>
            <HighlightedText text={item} projectId={projectId} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ArticleCareerPortfolio;
