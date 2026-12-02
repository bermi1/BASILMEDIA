// Projects (/os/projects): the GM & Finance portal manages projects and tasks; the Boss follows them.
import type { OsModule } from '../types';
import { ProjectPage, ProjectsBoard, TasksPage } from './pages';

export const projectsModule: OsModule = {
  key: 'projects',
  routes: [
    { path: 'projects', element: <ProjectsBoard /> },
    { path: 'projects/tasks', element: <TasksPage /> },
    { path: 'projects/:id', element: <ProjectPage /> },
  ],
};
