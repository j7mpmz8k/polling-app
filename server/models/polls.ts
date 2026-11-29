import pool from "../db/connection.js";

class PollError {
  ok: false = false;

  constructor(
    public reason: "BAD_INPUT" | "LOGIN_REQUIRED" | "ALREADY_VOTED" | "NOT_FOUND" | "FORBIDDEN",
    public message: string
  ) {}
}

class PollOption {
  constructor(
    public id: number,
    public text: string,
    public voteCount: number
  ) {}
}

class Poll {
  totalVotes: number;

  constructor(
    public id: number,
    public title: string,
    public description: string | null,
    public allowAnonymous: boolean,
    public createdAt: Date,
    public userId: number,
    public creatorUsername: string,
    public userVoteOptionId: number | null,
    public options: PollOption[]
  ) {
    let total = 0;
    for (const option of options) {
      total += option.voteCount;
    }
    this.totalVotes = total;
  }

  async vote(
    optionId: number,
    userId: number | null
  ): Promise<{ ok: true } | PollError> {
    if (!this.allowAnonymous && userId === null) {
      return new PollError("LOGIN_REQUIRED", "You must be logged in to vote on this poll.");
    }

    let targetOption: PollOption | null = null;
    for (const option of this.options) {
      if (option.id === optionId) {
        targetOption = option;
        break;
      }
    }

    if (!targetOption) {
      return new PollError("BAD_INPUT", "Selected option does not belong to this poll.");
    }

    const result = await pool.query(
      `INSERT INTO votes (poll_id, option_id, user_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (poll_id, user_id) DO NOTHING`,
      [this.id, optionId, userId]
    );

    if (result.rowCount === 0) {
      return new PollError("ALREADY_VOTED", "You have already voted on this poll.");
    }

    targetOption.voteCount += 1;
    this.totalVotes += 1;
    if (userId !== null) {
      this.userVoteOptionId = optionId;
    }

    return { ok: true };
  }
}

async function loadPolls(viewerId: number | null, pollId: number | null): Promise<Poll[]> {
  const pollResult = await pool.query(
    `SELECT
       polls.id,
       polls.title,
       polls.description,
       polls.allow_anonymous,
       polls.created_at,
       polls.user_id,
       users.username AS creator_username,
       my_vote.option_id AS user_vote_option_id
     FROM polls
     JOIN users ON users.id = polls.user_id
     LEFT JOIN votes AS my_vote
       ON my_vote.poll_id = polls.id
      AND my_vote.user_id = $1
     WHERE (polls.id = $2 OR $2 IS NULL)
     ORDER BY polls.created_at DESC`,
    [viewerId, pollId]
  );

  const optionResult = await pool.query(
    `SELECT
       options.id,
       options.poll_id,
       options.text,
       COUNT(votes.id) AS vote_count
     FROM options
     LEFT JOIN votes ON votes.option_id = options.id
     WHERE (options.poll_id = $1 OR $1 IS NULL)
     GROUP BY options.id
     ORDER BY options.id ASC`,
    [pollId]
  );

  const polls: Poll[] = [];
  for (const row of pollResult.rows) {
    const options: PollOption[] = [];
    for (const optRow of optionResult.rows) {
      if (optRow.poll_id === row.id) {
        options.push(
          new PollOption(optRow.id, optRow.text, Number(optRow.vote_count))
        );
      }
    }

    polls.push(
      new Poll(
        row.id,
        row.title,
        row.description,
        row.allow_anonymous,
        row.created_at,
        row.user_id,
        row.creator_username,
        row.user_vote_option_id,
        options
      )
    );
  }

  return polls;
}

export async function getAllPolls(viewerId: number | null): Promise<Poll[]> {
  return loadPolls(viewerId, null);
}

export async function getPollById(
  pollId: number,
  viewerId: number | null
): Promise<Poll | null> {
  const polls = await loadPolls(viewerId, pollId);
  return polls[0] || null;
}

export async function createPoll(
  userId: number,
  title: string,
  description: string | null,
  allowAnonymous: boolean,
  options: string[]
): Promise<{ ok: true; pollId: number } | PollError> {
  const cleanTitle = title.trim();
  if (cleanTitle === "") {
    return new PollError("BAD_INPUT", "Title is required.");
  }

  const cleanOptions: string[] = [];
  for (const option of options) {
    const trimmed = option.trim();
    if (trimmed !== "") {
      cleanOptions.push(trimmed);
    }
  }

  if (cleanOptions.length < 2) {
    return new PollError("BAD_INPUT", "You must provide at least 2 options.");
  }

  const pollResult = await pool.query(
    `INSERT INTO polls (user_id, title, description, allow_anonymous)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [userId, cleanTitle, description, allowAnonymous]
  );
  const newPollId = pollResult.rows[0].id;

  for (const optionText of cleanOptions) {
    await pool.query(
      `INSERT INTO options (poll_id, text)
       VALUES ($1, $2)`,
      [newPollId, optionText]
    );
  }

  return { ok: true, pollId: newPollId };
}

export async function deletePoll(
  pollId: number,
  userId: number
): Promise<{ ok: true } | PollError> {
  const pollResult = await pool.query(
    "SELECT user_id FROM polls WHERE id = $1",
    [pollId]
  );

  const pollRow = pollResult.rows[0];
  if (!pollRow) {
    return new PollError("NOT_FOUND", "Poll not found.");
  }

  if (pollRow.user_id !== userId) {
    return new PollError("FORBIDDEN", "You can only delete your own polls.");
  }

  await pool.query("DELETE FROM polls WHERE id = $1", [pollId]);
  return { ok: true };
}
