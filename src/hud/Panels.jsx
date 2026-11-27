import { useGame } from '../store/useGame.js';
import { Modal } from './Modal.jsx';
import { ProfilePanel } from './panels/ProfilePanel.jsx';
import { ProjectPanel, UpcomingPanel } from './panels/ProjectPanel.jsx';
import { SkillsPanel } from './panels/SkillsPanel.jsx';
import { StatsPanel } from './panels/StatsPanel.jsx';
import { ContactPanel } from './panels/ContactPanel.jsx';

export function Panels({ onRefresh, refreshing }) {
  const panel = useGame((s) => s.panel);
  const portfolio = useGame((s) => s.portfolio);
  const close = useGame((s) => s.closePanel);
  if (!panel) return null;

  const views = {
    profile: () => [portfolio.user.name, 'scroll', <ProfilePanel portfolio={portfolio} />],
    project: () => [
      portfolio.projects[panel.index]?.name ?? 'Proyectos',
      'inventory',
      <ProjectPanel key={panel.index} portfolio={portfolio} index={panel.index} />,
    ],
    upcoming: () => [portfolio.upcoming[panel.index].name, 'inventory', <UpcomingPanel portfolio={portfolio} index={panel.index} />],
    skills: () => ['Mina de habilidades', 'inventory', <SkillsPanel portfolio={portfolio} focus={panel.focus} />],
    stats: () => ['Estadísticas de GitHub', 'inventory', <StatsPanel portfolio={portfolio} onRefresh={onRefresh} refreshing={refreshing} />],
    contact: () => ['Torre de contacto', 'inventory', <ContactPanel portfolio={portfolio} />],
  };
  const [title, variant, content] = views[panel.type]();

  return (
    <Modal key={panel.type} title={title} variant={variant} onClose={close}>
      {content}
    </Modal>
  );
}
