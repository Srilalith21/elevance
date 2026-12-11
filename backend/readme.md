# API routes

All application routes except signup, login, and logout require the
authentication cookie.

## Authentication and users

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/user/me`
- `POST /api/user/subscription` (`{ "plan": "base" | "standard" | "pro" }`, demo checkout only)
- `POST /api/user/:userId/follow`
- `DELETE /api/user/:userId/follow`

Users receive 20 coins at signup, 5 coins on their first login each UTC day,
2 coins for asking a question, 3 coins for answering, and 10 coins for creating
a post. Subscription plans are monthly: Base (₹199), Standard (₹399), and Pro
(₹1,999). Checkout is simulated and does not charge a payment method.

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
