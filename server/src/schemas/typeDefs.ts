export const typeDefs = `
  enum IssueStatus {
    BACKLOG
    TODO
    IN_PROGRESS
    REVIEW
    DONE
  }

  enum IssuePriority {
    LOW
    MEDIUM
    HIGH
    URGENT
  }

  type User {
    id: ID!
    name: String!
    email: String!
  }

  type Project {
    id: ID!
    name: String!
    key: String!
    owner: User!
  }

  type Issue {
    id: ID!
    title: String!
    description: String
    status: IssueStatus!
    priority: IssuePriority!
    assignee: User
    project: Project!
    labels: [String!]!
    dueDate: String
  }

  type Query {
    hello: String!
    issues(projectId: ID!): [Issue!]!
    projects: [Project!]!
    me: User
  }

  type Mutation {
    register(name: String!, email: String!, password: String!): User!
    login(email: String!, password: String!): User!
    logout: Boolean!
    createProject(name: String!, key: String!): Project!
    createIssue(
      title: String!
      projectId: ID!
      description: String
      status: IssueStatus
      priority: IssuePriority
      assigneeId: ID
      labels: [String!]
      dueDate: String
    ): Issue!
    updateIssueStatus(issueId: ID!, status: IssueStatus!): Issue!
    updateIssue(issueId: ID!, input: UpdateIssueInput!): Issue!
    deleteIssue(issueId: ID!): Boolean!
  }

  input UpdateIssueInput {
    title: String
    description: String
    status: IssueStatus
    priority: IssuePriority
    assigneeId: ID
    labels: [String!]
    dueDate: String
  }
`;
