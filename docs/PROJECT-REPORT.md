# BlogSphere — Social Blog Post Management System

**Student:** Mohammad Shah Israil  
**Program:** Diploma in Engineering, Computer Science and Technology  
**Institute:** Sylhet Polytechnic Institute  
**Semester:** 8th semester, industrial attachment  
**Project type:** Full-stack web application

## Abstract
BlogSphere is a web platform for publishing and discovering articles. It allows writers to create and manage blog posts, while readers can react, comment, reply, bookmark, follow authors and report inappropriate content. Administrators supervise publication and community activity. The design emphasizes readability, responsive layouts and a straightforward workflow.

## Objectives
- Implement secure role-based authentication and author-owned content.
- Provide a publishing workflow from draft to admin approval.
- Connect React user interfaces to Laravel REST API and relational storage.
- Provide meaningful post-level analytics and community interactions.
- Practice database design, validation, testing and responsive design.

## Project modules
| Module | Responsibility |
|---|---|
| Public website | Featured, latest, trending, category-filtered articles and author pages |
| Authentication | Registration, sign-in, sign-out, password hashing and Sanctum tokens |
| Writer | CRUD, image upload, drafts, moderation status, Markdown preview |
| Community | Reactions, comments/replies, bookmarks, follows, notifications, reports |
| Analytics | Count posts, views, reactions, bookmarks; story lifetime views chart |
| Administration | Approve/reject/feature posts, categories, users, comments and reports |

## System architecture
React provides presentation and navigation, sending JSON and multipart requests through the REST API. Laravel validates inputs, verifies permission using Sanctum, performs database operations via Eloquent, and serializes results. Local storage on the server holds uploaded cover images. Laravel migrations support SQLite and MySQL.

## Database design
Users have many posts, comments, reactions and bookmarks. Posts belong to a user and have one category name. A comment optionally references a top-level parent comment on the same post. Reaction and bookmark records have unique user/post pairs. Followers store actor and followed author. Reports contain a user, a post and status. Activity stores notifications for recipients.

## Functional requirements
A guest can read public stories and register. A writer can submit content, modify their own articles, use community actions, and access personal analytics. An administrator can moderate content and block ordinary accounts. Pending and draft articles are hidden from the public list. Deleting a post also removes related interaction records.

## Nonfunctional requirements
Responsive UI, consistent visual hierarchy, input validation, protected private routes, hashed passwords, unique database constraints, helpful empty states and reproducible installation.

## Testing
Backend PHPUnit tests cover public listing, registration/login, unauthorized actions, ownership, publication approval, reaction/bookmark toggling, comment reply, view recording, report resolution, following and blocked users. Frontend Vite build checks JSX and bundling; browser workflow checks page rendering and common actions. See test results.

## Limitations
This is an academic demonstration, not a high-traffic production site. View counts are page opens, and the chart shows all-time counts per story. The project uses Markdown rather than a full rich-text editor. Tags, profile-photo uploads, sitewide settings and contact/email flows are not implemented.

## Conclusion
BlogSphere demonstrates how a modern full-stack web application can integrate responsive presentation, database relationships, authorization, user-created content and admin moderation without unnecessary architectural complexity.
