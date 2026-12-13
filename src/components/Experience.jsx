import { Briefcase, BookOpen, MapPin } from 'lucide-react';

const experiences = [
  {
    company: "JPMorgan Chase",
    role: "Software Engineer Intern",
    date: "June 2026 - August 2026",
    location: "Chicago, IL",
    description: [
      "Built a multi-agent observability system in Python on Amazon Bedrock and designed the orchestrator that routed queries to specialized agents.",
      "Connected AI agents to enterprise telemetry and version control via Model Context Protocol (MCP).",
      "Deployed the containerized app to Amazon EKS via Spinnaker and unit-tested core agent logic.",
      "Won first place at the JPMorgan Chase Global Hackathon in Chicago.",
      "Built a full-stack web app with React and Spring Boot (Java) for the JPMorgan Chase AI Challenge."
    ]
  },
  {
    company: "Tech In Residence - AbbVie",
    role: "SWE Student Participant",
    date: "January 2026 - May 2026",
    location: "Chicago, IL",
    description: [
      "Built a multi-agent AI system to automate competitive intelligence reports and reduce manual analysis.",
      "Interviewed subject matter experts, defined technical requirements, and briefed non-technical leaders."
    ]
  },
  {
    company: "SEO TECH Developer Program",
    role: "SEO Tech Developer Intern",
    date: "June 2025 - August 2025",
    location: "New York, NY - Remote",
    description: [
      "Developed BookKeep, a reading tracker with book discovery, using React, Flask, SQLite, and Open Library.",
      "Built REST endpoints and database schemas for authentication, data storage, and content updates.",
      "Worked in five-person Agile teams using Scrum-style sprints and Kanban boards."
    ]
  },
  {
    company: "University of Illinois Chicago",
    role: "IT Specialist Intern",
    date: "June 2024 - August 2024",
    location: "Chicago, IL",
    description: [
      "Created a Python desktop app with PyQt6 to help faculty capture and retrieve institutional knowledge, refining the design with their feedback.",
      "Integrated Google Cloud Speech and Pydub for transcription, then used Gemini and Groq to generate summaries and knowledge bases."
    ]
  }
];

const Experience = () => {
  return (
    <section className="container section">
      <h2 className="section-title">
        <Briefcase className="section-icon" /> Experience
      </h2>
      <div className="experience-timeline">
        <div className="timeline-line"></div>
        
        <div className="timeline-entries">
          {experiences.map((exp, idx) => (
            <div key={idx} className="timeline-entry">
              <div className="timeline-dot"></div>
              
              <div className="experience-header">
                <h3 className="experience-role">
                  {exp.role} <span className="experience-company">@ {exp.company}</span>
                </h3>
                <div className="experience-meta">
                  <span className="flex items-center gap-1.5"><BookOpen size={14} /> {exp.date}</span>
                  <span className="flex items-center gap-1.5"><MapPin size={14} /> {exp.location}</span>
                </div>
              </div>
              <ul className="experience-list">
                {exp.description.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Experience;
