'use client';

import {
    Box,
    Button,
    Input,
    VStack,
    HStack,
    Text,
    Badge,
    Skeleton,
    SkeletonText,
    Heading,
    Separator,
    Avatar,
    Flex,
    Textarea,
} from '@chakra-ui/react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { useRouter } from 'next/navigation';
import { ChangeEvent, ReactNode, useEffect, useMemo, useState } from 'react';

import { useProjects } from '@/hooks/useProjects';
import { useCreateProject } from '@/hooks/useCreateProject';
import { useProjectStore } from '@/store/useProjectStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useIssues } from '@/hooks/useIssues';
import { useCreateIssue } from '@/hooks/useCreateIssue';
import { useUpdateIssueStatus } from '@/hooks/useUpdateIssueStatus';
import { useUpdateIssue } from '@/hooks/useUpdateIssue';
import { useDeleteIssue } from '@/hooks/useDeleteIssue';
import { useLogout } from '@/hooks/useLogout';
import { Issue, Priority, Status } from '@/types/issue';
import { Project } from '@/types/project';

type ViewMode = 'board' | 'list';
type StatusFilter = Status | 'ALL';
type PriorityFilter = Priority | 'ALL';

const COLUMNS: { id: Status; label: string; color: string }[] = [
    { id: 'BACKLOG', label: 'Backlog', color: 'gray' },
    { id: 'TODO', label: 'To Do', color: 'blue' },
    { id: 'IN_PROGRESS', label: 'In Progress', color: 'yellow' },
    { id: 'REVIEW', label: 'Review', color: 'purple' },
    { id: 'DONE', label: 'Done', color: 'green' },
];

const PRIORITIES: Priority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

const PRIORITY_CONFIG: Record<Priority, { label: string; color: string }> = {
    LOW: { label: 'Low', color: 'gray' },
    MEDIUM: { label: 'Medium', color: 'blue' },
    HIGH: { label: 'High', color: 'orange' },
    URGENT: { label: 'Urgent', color: 'red' },
};

function SelectBox({
    value,
    onChange,
    ariaLabel,
    children,
}: {
    value: string;
    onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
    ariaLabel: string;
    children: ReactNode;
}) {
    return (
        <select
            aria-label={ariaLabel}
            value={value}
            onChange={onChange}
            style={{
                height: '32px',
                border: '1px solid #E2E8F0',
                borderRadius: '6px',
                background: 'white',
                color: '#2D3748',
                fontSize: '14px',
                padding: '0 8px',
            }}
        >
            {children}
        </select>
    );
}

function PriorityBadge({ priority }: { priority: Priority }) {
    const config = PRIORITY_CONFIG[priority];
    return (
        <Badge colorScheme={config.color} fontSize="xs" variant="subtle">
            {config.label}
        </Badge>
    );
}

function LabelBadges({ labels }: { labels: string[] }) {
    if (!labels.length) return null;

    return (
        <HStack gap={1} wrap="wrap" mt={2}>
            {labels.map((label) => (
                <Badge key={label} variant="outline" colorScheme="gray" fontSize="2xs">
                    {label}
                </Badge>
            ))}
        </HStack>
    );
}

function IssueCard({
    issue,
    index,
    onOpen,
}: {
    issue: Issue;
    index: number;
    onOpen: (issue: Issue) => void;
}) {
    return (
        <Draggable draggableId={issue.id} index={index}>
            {(provided, snapshot) => (
                <Box
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    bg="white"
                    border="1px solid"
                    borderColor={snapshot.isDragging ? 'blue.300' : 'gray.200'}
                    borderRadius="md"
                    p={3}
                    boxShadow={snapshot.isDragging ? 'lg' : 'sm'}
                    _hover={{ boxShadow: 'md', borderColor: 'gray.300' }}
                    transition="box-shadow 0.15s, border-color 0.15s"
                    cursor="grab"
                    mb={2}
                    onClick={() => onOpen(issue)}
                    data-testid={`issue-card-${issue.id}`}
                >
                    <Text fontWeight="semibold" fontSize="sm" mb={2} lineClamp={2}>
                        {issue.title}
                    </Text>
                    {issue.description && (
                        <Text color="gray.500" fontSize="xs" lineClamp={2} mb={2}>
                            {issue.description}
                        </Text>
                    )}
                    <HStack gap={2} wrap="wrap">
                        <PriorityBadge priority={issue.priority} />
                        {issue.dueDate && (
                            <Badge colorScheme="pink" fontSize="xs" variant="subtle">
                                {issue.dueDate.slice(0, 10)}
                            </Badge>
                        )}
                    </HStack>
                    <LabelBadges labels={issue.labels} />
                </Box>
            )}
        </Draggable>
    );
}

function KanbanColumn({
    column,
    issues,
    onOpenIssue,
}: {
    column: typeof COLUMNS[number];
    issues: Issue[];
    onOpenIssue: (issue: Issue) => void;
}) {
    return (
        <Droppable droppableId={column.id}>
            {(provided, snapshot) => (
                <Box
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    flex="1"
                    minW={{ base: '240px', lg: '220px' }}
                    maxW="300px"
                    bg={snapshot.isDraggingOver ? 'blue.50' : 'gray.50'}
                    borderRadius="md"
                    p={3}
                    minH="500px"
                    transition="background 0.15s"
                    border="2px solid"
                    borderColor={snapshot.isDraggingOver ? 'blue.200' : 'transparent'}
                    data-testid={`kanban-column-${column.id}`}
                >
                    <HStack mb={3} justify="space-between">
                        <HStack gap={2}>
                            <Badge colorScheme={column.color} variant="subtle">
                                {column.label}
                            </Badge>
                            <Text fontSize="xs" color="gray.500" fontWeight="bold">
                                {issues.length}
                            </Text>
                        </HStack>
                    </HStack>

                    {issues.map((issue, index) => (
                        <IssueCard
                            key={issue.id}
                            issue={issue}
                            index={index}
                            onOpen={onOpenIssue}
                        />
                    ))}

                    {issues.length === 0 && !snapshot.isDraggingOver && (
                        <Box
                            border="2px dashed"
                            borderColor="gray.200"
                            borderRadius="md"
                            p={4}
                            textAlign="center"
                        >
                            <Text fontSize="xs" color="gray.400">
                                No issues
                            </Text>
                        </Box>
                    )}

                    {provided.placeholder}
                </Box>
            )}
        </Droppable>
    );
}

function KanbanSkeleton() {
    return (
        <HStack gap={4} align="flex-start" overflowX="auto" pb={2}>
            {COLUMNS.map((col) => (
                <Box key={col.id} flex="1" minW="200px" bg="gray.50" borderRadius="md" p={3}>
                    <Skeleton height="20px" width="80px" mb={3} />
                    {[1, 2].map((i) => (
                        <Box key={i} bg="white" borderRadius="md" p={3} mb={2}>
                            <SkeletonText noOfLines={2} />
                        </Box>
                    ))}
                </Box>
            ))}
        </HStack>
    );
}

function ProjectSidebar({
    projects,
    currentProject,
    onSelect,
}: {
    projects: Project[];
    currentProject: Project | null;
    onSelect: (project: Project) => void;
}) {
    const [name, setName] = useState('');
    const [key, setKey] = useState('');
    const { mutate, isPending } = useCreateProject();

    const handleCreate = () => {
        if (!name.trim() || !key.trim()) return;

        mutate(
            { name, key },
            {
                onSuccess: (data) => {
                    onSelect(data.createProject);
                    setName('');
                    setKey('');
                }
            }
        );
    };

    return (
        <Box
            w={{ base: '100%', md: '260px' }}
            flexShrink={0}
            borderRight={{ base: '0', md: '1px solid' }}
            borderBottom={{ base: '1px solid', md: '0' }}
            borderColor="gray.200"
            p={4}
            h={{ base: 'auto', md: '100vh' }}
            maxH={{ base: 'none', md: '100vh' }}
            overflowY="auto"
        >
            <Heading size="sm" mb={4} color="gray.600">
                Projects
            </Heading>

            <VStack gap={1} align="stretch" mb={6}>
                {projects.map((project) => (
                    <Box
                        key={project.id}
                        px={3}
                        py={2}
                        borderRadius="md"
                        cursor="pointer"
                        bg={currentProject?.id === project.id ? 'blue.50' : 'transparent'}
                        color={currentProject?.id === project.id ? 'blue.700' : 'gray.700'}
                        fontWeight={currentProject?.id === project.id ? 'semibold' : 'normal'}
                        _hover={{ bg: currentProject?.id === project.id ? 'blue.50' : 'gray.100' }}
                        onClick={() => onSelect(project)}
                        fontSize="sm"
                        data-testid={`project-${project.key}`}
                    >
                        <HStack gap={2}>
                            <Avatar.Root size="xs">
                                <Avatar.Fallback bg="blue.400" color="white" fontSize="xs">
                                    {project.key.slice(0, 2)}
                                </Avatar.Fallback>
                            </Avatar.Root>
                            <Text truncate>{project.name}</Text>
                        </HStack>
                    </Box>
                ))}

                {projects.length === 0 && (
                    <Text fontSize="xs" color="gray.400" px={3}>
                        No projects yet
                    </Text>
                )}
            </VStack>

            <Separator mb={4} />

            <Text fontSize="xs" fontWeight="bold" color="gray.500" mb={2} textTransform="uppercase">
                New Project
            </Text>

            <VStack gap={2}>
                <Input
                    placeholder="Project name"
                    aria-label="Project name"
                    size="sm"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    data-testid="project-name-input"
                />
                <Input
                    placeholder="Key (ENG, PROJ...)"
                    aria-label="Project key"
                    size="sm"
                    value={key}
                    onChange={(event) => setKey(event.target.value.toUpperCase())}
                    maxLength={7}
                    data-testid="project-key-input"
                />
                <Button
                    size="sm"
                    colorScheme="blue"
                    width="full"
                    onClick={handleCreate}
                    loading={isPending}
                    disabled={!name.trim() || !key.trim()}
                    data-testid="create-project-button"
                >
                    Create Project
                </Button>
            </VStack>
        </Box>
    );
}

function IssueFilters({
    search,
    status,
    priority,
    viewMode,
    onSearchChange,
    onStatusChange,
    onPriorityChange,
    onViewModeChange,
}: {
    search: string;
    status: StatusFilter;
    priority: PriorityFilter;
    viewMode: ViewMode;
    onSearchChange: (value: string) => void;
    onStatusChange: (value: StatusFilter) => void;
    onPriorityChange: (value: PriorityFilter) => void;
    onViewModeChange: (value: ViewMode) => void;
}) {
    return (
        <Flex gap={2} align="center" wrap="wrap">
            <Input
                placeholder="Search issues"
                aria-label="Search issues"
                size="sm"
                w={{ base: '100%', sm: '220px' }}
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                data-testid="issue-search-input"
            />
            <SelectBox
                ariaLabel="Status filter"
                value={status}
                onChange={(event) => onStatusChange(event.target.value as StatusFilter)}
            >
                <option value="ALL">All statuses</option>
                {COLUMNS.map((column) => (
                    <option key={column.id} value={column.id}>
                        {column.label}
                    </option>
                ))}
            </SelectBox>
            <SelectBox
                ariaLabel="Priority filter"
                value={priority}
                onChange={(event) => onPriorityChange(event.target.value as PriorityFilter)}
            >
                <option value="ALL">All priorities</option>
                {PRIORITIES.map((item) => (
                    <option key={item} value={item}>
                        {PRIORITY_CONFIG[item].label}
                    </option>
                ))}
            </SelectBox>
            <HStack gap={1}>
                <Button
                    size="sm"
                    variant={viewMode === 'board' ? 'solid' : 'outline'}
                    onClick={() => onViewModeChange('board')}
                    data-testid="board-view-button"
                >
                    Board
                </Button>
                <Button
                    size="sm"
                    variant={viewMode === 'list' ? 'solid' : 'outline'}
                    onClick={() => onViewModeChange('list')}
                    data-testid="list-view-button"
                >
                    List
                </Button>
            </HStack>
        </Flex>
    );
}

function IssueList({
    issues,
    onOpenIssue,
}: {
    issues: Issue[];
    onOpenIssue: (issue: Issue) => void;
}) {
    return (
        <VStack align="stretch" gap={2} data-testid="issue-list">
            {issues.map((issue) => (
                <Box
                    key={issue.id}
                    border="1px solid"
                    borderColor="gray.200"
                    borderRadius="md"
                    p={3}
                    bg="white"
                    _hover={{ borderColor: 'gray.300', boxShadow: 'sm' }}
                    onClick={() => onOpenIssue(issue)}
                    cursor="pointer"
                    data-testid={`issue-row-${issue.id}`}
                >
                    <Flex gap={3} justify="space-between" align={{ base: 'flex-start', md: 'center' }} wrap="wrap">
                        <Box minW={0}>
                            <Text fontWeight="semibold" fontSize="sm">
                                {issue.title}
                            </Text>
                            {issue.description && (
                                <Text color="gray.500" fontSize="xs" lineClamp={1}>
                                    {issue.description}
                                </Text>
                            )}
                        </Box>
                        <HStack gap={2} wrap="wrap">
                            <Badge colorScheme="gray" variant="subtle">
                                {COLUMNS.find((column) => column.id === issue.status)?.label}
                            </Badge>
                            <PriorityBadge priority={issue.priority} />
                            {issue.assignee && (
                                <Badge colorScheme="teal" variant="subtle">
                                    {issue.assignee.name}
                                </Badge>
                            )}
                            {issue.dueDate && (
                                <Badge colorScheme="pink" variant="subtle">
                                    {issue.dueDate.slice(0, 10)}
                                </Badge>
                            )}
                        </HStack>
                    </Flex>
                    <LabelBadges labels={issue.labels} />
                </Box>
            ))}

            {issues.length === 0 && (
                <Box border="1px dashed" borderColor="gray.200" borderRadius="md" p={6} textAlign="center">
                    <Text color="gray.400" fontSize="sm">
                        No issues match these filters
                    </Text>
                </Box>
            )}
        </VStack>
    );
}

function IssueEditor({
    issue,
    projectId,
    onClose,
}: {
    issue: Issue;
    projectId: string;
    onClose: () => void;
}) {
    const [title, setTitle] = useState(issue.title);
    const [description, setDescription] = useState(issue.description ?? '');
    const [status, setStatus] = useState<Status>(issue.status);
    const [priority, setPriority] = useState<Priority>(issue.priority);
    const [labels, setLabels] = useState(issue.labels.join(', '));
    const [dueDate, setDueDate] = useState(issue.dueDate?.slice(0, 10) ?? '');
    const updateIssue = useUpdateIssue();
    const deleteIssue = useDeleteIssue();

    const parsedLabels = labels
        .split(',')
        .map((label) => label.trim())
        .filter(Boolean);

    const handleSave = () => {
        if (!title.trim()) return;

        updateIssue.mutate(
            {
                issueId: issue.id,
                projectId,
                input: {
                    title: title.trim(),
                    description,
                    status,
                    priority,
                    labels: parsedLabels,
                    dueDate: dueDate || null,
                }
            },
            { onSuccess: onClose }
        );
    };

    const handleDelete = () => {
        deleteIssue.mutate(
            { issueId: issue.id, projectId },
            { onSuccess: onClose }
        );
    };

    return (
        <Flex
            position="fixed"
            inset={0}
            bg="blackAlpha.500"
            align="center"
            justify="center"
            p={4}
            zIndex={20}
            role="dialog"
            aria-modal="true"
            aria-label="Edit issue"
        >
            <Box bg="white" borderRadius="md" p={5} w="full" maxW="560px" boxShadow="xl">
                <HStack justify="space-between" align="flex-start" mb={4}>
                    <Box>
                        <Heading size="sm">Edit Issue</Heading>
                        {issue.assignee && (
                            <Text color="gray.500" fontSize="xs">
                                Assigned to {issue.assignee.name}
                            </Text>
                        )}
                    </Box>
                    <Button size="sm" variant="ghost" onClick={onClose} data-testid="close-issue-editor">
                        Close
                    </Button>
                </HStack>

                <VStack gap={3} align="stretch">
                    <Input
                        aria-label="Issue title"
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        data-testid="edit-issue-title"
                    />
                    <Textarea
                        aria-label="Issue description"
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        minH="120px"
                        data-testid="edit-issue-description"
                    />
                    <Flex gap={3} wrap="wrap">
                        <Box flex="1" minW="160px">
                            <Text fontSize="xs" color="gray.500" mb={1}>
                                Status
                            </Text>
                            <SelectBox
                                ariaLabel="Issue status"
                                value={status}
                                onChange={(event) => setStatus(event.target.value as Status)}
                            >
                                {COLUMNS.map((column) => (
                                    <option key={column.id} value={column.id}>
                                        {column.label}
                                    </option>
                                ))}
                            </SelectBox>
                        </Box>
                        <Box flex="1" minW="160px">
                            <Text fontSize="xs" color="gray.500" mb={1}>
                                Priority
                            </Text>
                            <SelectBox
                                ariaLabel="Issue priority"
                                value={priority}
                                onChange={(event) => setPriority(event.target.value as Priority)}
                            >
                                {PRIORITIES.map((item) => (
                                    <option key={item} value={item}>
                                        {PRIORITY_CONFIG[item].label}
                                    </option>
                                ))}
                            </SelectBox>
                        </Box>
                    </Flex>
                    <Input
                        aria-label="Issue labels"
                        placeholder="Labels separated by commas"
                        value={labels}
                        onChange={(event) => setLabels(event.target.value)}
                        data-testid="edit-issue-labels"
                    />
                    <Input
                        aria-label="Issue due date"
                        type="date"
                        value={dueDate}
                        onChange={(event) => setDueDate(event.target.value)}
                        data-testid="edit-issue-due-date"
                    />
                </VStack>

                <Flex justify="space-between" gap={3} mt={5} wrap="wrap">
                    <Button
                        colorScheme="red"
                        variant="outline"
                        onClick={handleDelete}
                        loading={deleteIssue.isPending}
                        data-testid="delete-issue-button"
                    >
                        Delete Issue
                    </Button>
                    <HStack>
                        <Button variant="outline" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button
                            colorScheme="blue"
                            onClick={handleSave}
                            loading={updateIssue.isPending}
                            disabled={!title.trim()}
                            data-testid="save-issue-button"
                        >
                            Save Changes
                        </Button>
                    </HStack>
                </Flex>
            </Box>
        </Flex>
    );
}

export default function Dashboard() {
    const router = useRouter();
    const { user, loading: authLoading } = useAuthStore();
    const { data: projectsData, isLoading: projectsLoading } = useProjects(!!user);
    const { setProject, currentProject } = useProjectStore();
    const { data: issuesData, isLoading: issuesLoading } = useIssues(currentProject?.id);
    const { mutate: createIssue, isPending: creatingIssue } = useCreateIssue();
    const { mutate: updateStatus } = useUpdateIssueStatus();
    const { mutate: logout, isPending: loggingOut } = useLogout();

    const [issueTitle, setIssueTitle] = useState('');
    const [viewMode, setViewMode] = useState<ViewMode>('board');
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
    const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('ALL');
    const [editingIssue, setEditingIssue] = useState<Issue | null>(null);

    useEffect(() => {
        if (!authLoading && !user) router.push('/login');
    }, [user, authLoading, router]);

    const projects: Project[] = projectsData?.projects ?? [];
    const allIssues = useMemo(() => issuesData?.issues ?? [], [issuesData?.issues]);

    const filteredIssues = useMemo(() => {
        const query = search.trim().toLowerCase();

        return allIssues.filter((issue) => {
            const matchesSearch = !query
                || issue.title.toLowerCase().includes(query)
                || (issue.description ?? '').toLowerCase().includes(query)
                || issue.labels.some((label) => label.toLowerCase().includes(query));
            const matchesStatus = statusFilter === 'ALL' || issue.status === statusFilter;
            const matchesPriority = priorityFilter === 'ALL' || issue.priority === priorityFilter;

            return matchesSearch && matchesStatus && matchesPriority;
        });
    }, [allIssues, priorityFilter, search, statusFilter]);

    const groupedIssues = COLUMNS.reduce<Record<Status, Issue[]>>((acc, column) => {
        acc[column.id] = filteredIssues.filter((issue) => issue.status === column.id);
        return acc;
    }, {} as Record<Status, Issue[]>);

    const handleDragEnd = (result: DropResult) => {
        const { destination, draggableId } = result;
        if (!destination || !currentProject) return;

        const destinationStatus = destination.droppableId as Status;
        const issue = allIssues.find((item) => item.id === draggableId);
        if (!issue || issue.status === destinationStatus) return;

        updateStatus({
            issueId: draggableId,
            status: destinationStatus,
            projectId: currentProject.id,
        });
    };

    const handleCreateIssue = () => {
        if (!issueTitle.trim() || !currentProject) return;

        createIssue(
            {
                title: issueTitle,
                projectId: currentProject.id,
                status: 'BACKLOG',
                priority: 'MEDIUM',
            },
            {
                onSuccess: () => setIssueTitle('')
            }
        );
    };

    if (authLoading || projectsLoading) return <KanbanSkeleton />;
    if (!user) return null;

    return (
        <Flex h={{ base: 'auto', md: '100vh' }} minH="100vh" overflow="hidden" direction={{ base: 'column', md: 'row' }}>
            <ProjectSidebar
                projects={projects}
                currentProject={currentProject}
                onSelect={setProject}
            />

            <Box flex="1" overflow="auto" p={{ base: 4, md: 6 }} bg="white">
                {!currentProject ? (
                    <Flex
                        direction="column"
                        align="center"
                        justify="center"
                        h="60vh"
                        gap={3}
                    >
                        <Text fontSize="xl" fontWeight="bold" color="gray.500">
                            Select a project
                        </Text>
                        <Text fontSize="sm" color="gray.400">
                            Choose a project from the sidebar to see its issues
                        </Text>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => logout(undefined, { onSuccess: () => router.push('/login') })}
                            loading={loggingOut}
                            data-testid="logout-button"
                        >
                            Logout
                        </Button>
                    </Flex>
                ) : (
                    <>
                        <Flex justify="space-between" align={{ base: 'stretch', lg: 'flex-start' }} gap={4} mb={5} wrap="wrap">
                            <Box>
                                <Heading size="md">{currentProject.name}</Heading>
                                <Text fontSize="sm" color="gray.500">
                                    {currentProject.key}
                                </Text>
                            </Box>

                            <HStack gap={2} wrap="wrap" justify={{ base: 'flex-start', lg: 'flex-end' }}>
                                <Input
                                    placeholder="New issue title..."
                                    aria-label="New issue title"
                                    size="sm"
                                    w={{ base: '100%', sm: '260px' }}
                                    value={issueTitle}
                                    onChange={(event) => setIssueTitle(event.target.value)}
                                    onKeyDown={(event) => event.key === 'Enter' && handleCreateIssue()}
                                    data-testid="new-issue-title-input"
                                />
                                <Button
                                    size="sm"
                                    colorScheme="blue"
                                    onClick={handleCreateIssue}
                                    loading={creatingIssue}
                                    disabled={!issueTitle.trim()}
                                    data-testid="create-issue-button"
                                >
                                    Add Issue
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => logout(undefined, { onSuccess: () => router.push('/login') })}
                                    loading={loggingOut}
                                    data-testid="logout-button"
                                >
                                    Logout
                                </Button>
                            </HStack>
                        </Flex>

                        <Flex justify="space-between" align="center" gap={3} mb={4} wrap="wrap">
                            <IssueFilters
                                search={search}
                                status={statusFilter}
                                priority={priorityFilter}
                                viewMode={viewMode}
                                onSearchChange={setSearch}
                                onStatusChange={setStatusFilter}
                                onPriorityChange={setPriorityFilter}
                                onViewModeChange={setViewMode}
                            />
                            <Text color="gray.500" fontSize="sm">
                                {filteredIssues.length} issue{filteredIssues.length === 1 ? '' : 's'}
                            </Text>
                        </Flex>

                        {issuesLoading ? (
                            <KanbanSkeleton />
                        ) : viewMode === 'board' ? (
                            <DragDropContext onDragEnd={handleDragEnd}>
                                <HStack
                                    gap={4}
                                    align="flex-start"
                                    pb={4}
                                    css={{ '&::-webkit-scrollbar': { height: '6px' } }}
                                    data-testid="kanban-board"
                                >
                                    {COLUMNS.map((column) => (
                                        <KanbanColumn
                                            key={column.id}
                                            column={column}
                                            issues={groupedIssues[column.id]}
                                            onOpenIssue={setEditingIssue}
                                        />
                                    ))}
                                </HStack>
                            </DragDropContext>
                        ) : (
                            <IssueList issues={filteredIssues} onOpenIssue={setEditingIssue} />
                        )}
                    </>
                )}
            </Box>

            {currentProject && editingIssue && (
                <IssueEditor
                    key={editingIssue.id}
                    issue={editingIssue}
                    projectId={currentProject.id}
                    onClose={() => setEditingIssue(null)}
                />
            )}
        </Flex>
    );
}
