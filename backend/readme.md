# API routes

All application routes except signup, login, and logout require the
authentication cookie.

## Authentication and users

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/user/me`

## Posts and feed

- `GET /api/feed/:page`
- `POST /api/post/create` (multipart fields: `description`, optional `image`)
- `POST /api/post/:postId/reaction` (`{ "reaction": "like" | "dislike" }`)
- `POST /api/post/:postId/share`
- `POST /api/post/comment/:postId` (`{ "comment": "..." }`)
- `DELETE /api/post/:postId`

## Questions and answers

- `GET /api/question` (supports `page`, `limit`, `search`, `sort`, `filter`)
- `POST /api/question/create`
- `GET /api/question/:questionId`
- `PATCH /api/question/:questionId`
- `POST /api/question/:questionId/vote`
- `DELETE /api/question/:questionId`
- `POST /api/answer/:questionId`
