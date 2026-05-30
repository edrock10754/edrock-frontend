const RESOURCES_BY_ROLE = {
  STUDENT: [
    { icon: "📖", title: "Lesson library", desc: "Replay videos and activities from your class missions." },
    { icon: "✏️", title: "Practice quizzes", desc: "Open the Learning screen to take quizzes and earn badges." },
    { icon: "🎯", title: "Study tips", desc: "Review one mission at a time and track skills on the Progress screen." },
    { icon: "💬", title: "Ask your teacher", desc: "Message your teacher if you are stuck on a lesson or quiz." },
  ],
  TEACHER: [
    { icon: "📋", title: "Class rosters", desc: "Load a class ID on the Learning screen to view and support learners." },
    { icon: "📊", title: "Export reports", desc: "Generate class reports from the Learning workspace." },
    { icon: "📝", title: "Lesson plans", desc: "Align daily missions with your curriculum map." },
    { icon: "🔔", title: "Alerts", desc: "Check Progress for students who need extra help." },
  ],
  PARENT: [
    { icon: "👧", title: "Child progress", desc: "Open Progress to see skills, quizzes, and weekly trends." },
    { icon: "📅", title: "Weekly summary", desc: "Review quiz completions and encouragement messages." },
    { icon: "📱", title: "WhatsApp updates", desc: "Preview progress messages for your learner (demo)." },
    { icon: "🏫", title: "School contact", desc: "Reach out to your school for account or class questions." },
  ],
  PRINCIPAL: [
    { icon: "🏫", title: "School dashboard", desc: "Overview and Progress show school-wide performance." },
    { icon: "👩‍🏫", title: "Teacher metrics", desc: "Compare classes and quiz averages across faculty." },
    { icon: "📈", title: "Student growth", desc: "Track lesson completion and assessment trends." },
    { icon: "📄", title: "Reports", desc: "Use data from Progress when planning interventions." },
  ],
  ADMIN: [
    { icon: "🏫", title: "Schools", desc: "Create schools and principal accounts from the Learning screen." },
    { icon: "👤", title: "Users & classes", desc: "Invite users and set up classes for each campus." },
    { icon: "📊", title: "Analytics", desc: "Refresh analytics on Overview or Progress." },
    { icon: "💬", title: "WhatsApp", desc: "Configure school messaging integrations." },
  ],
};

export default function PortalResources({ role }) {
  const items = RESOURCES_BY_ROLE[role] || RESOURCES_BY_ROLE.STUDENT;

  return (
    <div className="stack-spaced portal-screen">
      <header className="portal-screen-header">
        <h2 className="display-serif-xs">Resources</h2>
        <p className="muted">Tools and guides for your {role.replace("_", " ").toLowerCase()} workspace.</p>
      </header>
      <div className="resource-grid">
        {items.map((item) => (
          <article className="card resource-card" key={item.title}>
            <span className="resource-card-icon" aria-hidden="true">
              {item.icon}
            </span>
            <h3>{item.title}</h3>
            <p className="muted">{item.desc}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
