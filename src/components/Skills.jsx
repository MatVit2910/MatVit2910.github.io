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
        <User className="section-icon" /> Skills & Education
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

        <div className="sketch-panel">
          <h3 className="skill-panel-title">Education</h3>
          <div>
            <h4 className="education-degree">University of Illinois Chicago</h4>
            <p className="education-detail">B.S. in Computer Science • May 2027</p>
            <div className="flex items-center gap-2 education-gpa">
              <strong>GPA:</strong> <span className="mono-text">4.0 / 4.0</span>
            </div>
            <div className="education-awards">
              <strong>Awards:</strong> Dean's List, Remarkable Futures Scholarship
            </div>
            <div className="education-awards">
              <strong>Coursework:</strong> Data Structures, Software Design, Systems Programming, Machine Organization, Computer Design, Languages and Automata, Programming Language Design and Implementation
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Skills;
