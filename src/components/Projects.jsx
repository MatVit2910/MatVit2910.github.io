import { Code2, Award, Terminal } from 'lucide-react';

const projects = [
  {
    title: "JPMorgan Chase Code for Good Hackathon",
    date: "November 2025",
    description: "Built a nonprofit donor transparency platform in 24 hours using React, TypeScript, Python, and MongoDB.",
    extra: "Used the Gemini API to parse reports and populate personalized email templates with donor statistics.",
    tech: ["React", "TypeScript", "Python", "Gemini API", "MongoDB", "MUI", "TailwindCSS"],
    icon: <Award className="filter-rough" size={28} />
  },
  {
    title: "NASA Space Apps Chicago Hackathon",
    date: "October 2025",
    description: "Worked on a five-person team to build a Python backend that processed NASA datasets and mapped optimal plant blooming seasons with the Google Maps API.",
    tech: ["React", "TypeScript", "Python", "Flask", "Google Maps API", "AppEEARS API", "Elasticsearch"],
    icon: <Code2 className="filter-rough" size={28} />
  },
  {
    title: "AutoGit | Personal Project",
    date: "September 2025",
    description: "Built a Python command-line tool that uses the Groq API to generate commit messages from Git diffs.",
    tech: ["Python", "Git", "Groq API"],
    icon: <Terminal className="filter-rough" size={28} />
  }
];

const Projects = () => {
  return (
    <section className="container section">
      <h2 className="section-title">
        <Code2 className="section-icon" /> Projects &amp; Hackathons
      </h2>
      <div className="card-grid">
        {projects.map((project, idx) => (
          <div key={idx} className="sketch-panel card">
            <div className="card-header">
              <div className="card-icon">{project.icon}</div>
              <span className="card-date">{project.date}</span>
            </div>
            <h3 className="card-title">{project.title}</h3>
            <p className="card-description card-description-spaced">{project.description}</p>
            {project.extra && (
              <p className="card-description card-description-spaced">{project.extra}</p>
            )}
            <div className="tech-badges">
              {project.tech.map((tech, i) => (
                <span key={i} className="badge">{tech}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Projects;
