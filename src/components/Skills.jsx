import { User } from 'lucide-react';

const skillCategories = [
  { title: "Languages & Web", skills: ["Python", "Java", "TypeScript", "JavaScript", "C", "C++", "Go", "HTML", "CSS"] },
  { title: "Frameworks & Libraries", skills: ["React", "Spring Boot", "Flask", "FastAPI", "Tailwind CSS", "MUI", "PyQt6", "Pydub", "CrewAI"] },
  { title: "Cloud & Tools", skills: ["AWS (Amazon Bedrock, Amazon EKS)", "Google Cloud", "Docker", "Spinnaker", "Git", "Linux"] },
  { title: "Databases & Search", skills: ["MySQL", "SQLite", "MongoDB", "Elasticsearch"] },
];

const Skills = () => {
  return (
    <section className="container section">
      <h2 className="section-title">
        <User className="section-icon" /> Skills
      </h2>

      <div className="card-grid">
        {skillCategories.map((cat, idx) => (
          <div key={idx} className="sketch-panel">
            <h3 className="skill-panel-title">{cat.title}</h3>
            <div className="skill-badges">
              {cat.skills.map((skill, i) => (
                <span key={i} className="badge badge-skill">{skill}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Skills;
