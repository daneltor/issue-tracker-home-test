import { create } from 'zustand';

type Project = {
    id: string;
    name: string;
    key: string;
};

type ProjectStore = {
    currentProject: Project | null;
    setProject: (project: Project) => void;
    clearProject: () => void;
};

export const useProjectStore = create<ProjectStore>((set) => ({
    currentProject: null,
    setProject: (project) => set({ currentProject: project }),
    clearProject: () => set({ currentProject: null })
}));
