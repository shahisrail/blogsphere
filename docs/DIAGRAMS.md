# ER diagram
```mermaid
erDiagram
 USERS ||--o{ POSTS : writes
 USERS ||--o{ COMMENTS : makes
 POSTS ||--o{ COMMENTS : receives
 COMMENTS o|--o{ COMMENTS : replies
 USERS ||--o{ REACTIONS : gives
 POSTS ||--o{ REACTIONS : receives
 USERS ||--o{ BOOKMARKS : saves
 POSTS ||--o{ BOOKMARKS : saved
 USERS ||--o{ FOLLOWERS : follows
 USERS ||--o{ FOLLOWERS : followed_by
 USERS ||--o{ REPORTS : submits
 POSTS ||--o{ REPORTS : reported
 USERS ||--o{ ACTIVITY : receives
 CATEGORIES ||--o{ POSTS : categorizes_by_name
```

# Use case diagram
```mermaid
flowchart LR
 Guest([Guest]) --> Browse[Browse and search articles]
 Guest --> Login[Register / log in]
 Writer([Writer]) --> Publish[Create, edit and submit story]
 Writer --> Engage[React, comment, reply, bookmark and follow]
 Writer --> Analytics[View personal analytics]
 Writer --> Report[Report story]
 Admin([Admin]) --> Review[Approve, reject or feature posts]
 Admin --> Manage[Manage users, categories, comments and reports]
```

# Publication workflow
```mermaid
flowchart LR
 Draft --> Pending
 Pending --> Review{Admin review}
 Review -->|Approve| Published
 Review -->|Reject| Rejected
 Rejected --> Draft
 Published -->|Author edits| Pending
```
