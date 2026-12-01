import express from "express";
import { requireAuth, AuthRequest } from "../middleware/auth.js";
import {
  createPoll,
  getAllPolls,
  getPollById,
  deletePoll,
} from "../models/polls.js";

const router = express.Router();

function getErrorStatus(reason: string): number {
  switch (reason) {
    case "LOGIN_REQUIRED":
      return 401;
    case "FORBIDDEN":
      return 403;
    case "NOT_FOUND":
      return 404;
    case "ALREADY_VOTED":
      return 409;
    default:
      return 400;
  }
}

function getUserId(req: AuthRequest): number | null {
  if (req.user) {
    return req.user.id;
  }
  return null;
}

// GET /api/polls -> 200 { polls: Poll[] }
router.get("/", async (req: AuthRequest, res) => {
  try {
    const polls = await getAllPolls(getUserId(req));
    res.json({ polls });
  } catch (err) {
    console.error("Error fetching polls:", err);
    res.status(500).json({ error: "Server error." });
  }
});

// GET /api/polls/:id -> 200 { poll: Poll } | 400/404 { error: string }
router.get("/:id", async (req: AuthRequest, res) => {
  const pollId = Number(req.params.id);
  if (!pollId) {
    res.status(400).json({ error: "Invalid poll ID." });
    return;
  }

  try {
    const poll = await getPollById(pollId, getUserId(req));
    if (!poll) {
      res.status(404).json({ error: "Poll not found." });
      return;
    }

    res.json({ poll });
  } catch (err) {
    console.error("Error fetching poll:", err);
    res.status(500).json({ error: "Server error." });
  }
});

// POST /api/polls -> 201 { id: number } | 400 { error: string }
router.post("/", requireAuth, async (req: AuthRequest, res) => {
  const { title, description, allow_anonymous, options } = req.body;

  try {
    const result = await createPoll(
      req.user!.id,
      title || "",
      description || null,
      Boolean(allow_anonymous),
      options || []
    );

    if (!result.ok) {
      res.status(getErrorStatus(result.reason)).json({ error: result.message });
      return;
    }

    res.status(201).json({ id: result.pollId });
  } catch (err) {
    console.error("Error creating poll:", err);
    res.status(500).json({ error: "Server error." });
  }
});

// POST /api/polls/:id/vote -> 200 { poll: Poll } | 400/401/404/409 { error: string }
router.post("/:id/vote", async (req: AuthRequest, res) => {
  const pollId = Number(req.params.id);
  if (!pollId) {
    res.status(400).json({ error: "Invalid poll ID." });
    return;
  }

  const optionId = Number(req.body.option_id);
  if (!optionId) {
    res.status(400).json({ error: "A valid option_id is required." });
    return;
  }

  try {
    const userId = getUserId(req);
    const poll = await getPollById(pollId, userId);
    if (!poll) {
      res.status(404).json({ error: "Poll not found." });
      return;
    }

    const result = await poll.vote(optionId, userId);
    if (!result.ok) {
      res.status(getErrorStatus(result.reason)).json({ error: result.message });
      return;
    }

    res.json({ poll });
  } catch (err) {
    console.error("Error voting on poll:", err);
    res.status(500).json({ error: "Server error." });
  }
});

// DELETE /api/polls/:id -> 200 { message: string } | 400/403/404 { error: string }
router.delete("/:id", requireAuth, async (req: AuthRequest, res) => {
  const pollId = Number(req.params.id);
  if (!pollId) {
    res.status(400).json({ error: "Invalid poll ID." });
    return;
  }

  try {
    const result = await deletePoll(pollId, req.user!.id);
    if (!result.ok) {
      res.status(getErrorStatus(result.reason)).json({ error: result.message });
      return;
    }

    res.json({ message: "Poll deleted." });
  } catch (err) {
    console.error("Error deleting poll:", err);
    res.status(500).json({ error: "Server error." });
  }
});

export default router;
