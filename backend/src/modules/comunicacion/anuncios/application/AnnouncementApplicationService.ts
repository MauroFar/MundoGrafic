export interface AnnouncementSnapshot {
  active: boolean;
  title: string;
  message: string;
  startedAt: string | null;
  votes: {
    agree: number;
    disagree: number;
    total: number;
  };
  comments: Array<{
    userId: string;
    comment: string;
    createdAt: string;
  }>;
  users: Record<string, "agree" | "disagree">;
  activity: Array<{
    userId: string;
    action: string;
    userName: string;
    comment: string;
    createdAt: string;
  }>;
}

export interface AnnouncementEvent {
  type: "announcement" | "clear";
  [key: string]: unknown;
}

export class AnnouncementApplicationError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "AnnouncementApplicationError";
  }
}

const emptySnapshot = (): AnnouncementSnapshot => ({
  active: false,
  title: "",
  message: "",
  startedAt: null,
  votes: { agree: 0, disagree: 0, total: 0 },
  comments: [],
  users: {},
  activity: [],
});

export class AnnouncementApplicationService {
  private state = emptySnapshot();
  private readonly subscribers = new Set<(event: AnnouncementEvent) => void>();

  getSnapshot(): AnnouncementSnapshot {
    return {
      ...this.state,
      title: this.state.title || "Actualización programada",
      votes: { ...this.state.votes },
      comments: this.state.comments.slice(0, 8),
      users: { ...this.state.users },
      activity: this.state.activity.slice(0, 20),
    };
  }

  subscribe(subscriber: (event: AnnouncementEvent) => void): () => void {
    this.subscribers.add(subscriber);
    return () => this.subscribers.delete(subscriber);
  }

  publish(title: unknown, message: unknown): AnnouncementSnapshot {
    const titleText = String(title || "Actualización programada").trim();
    const messageText = String(message || "").trim();

    if (!messageText) {
      throw new AnnouncementApplicationError("El mensaje es obligatorio.", 400);
    }

    this.state = {
      ...emptySnapshot(),
      active: true,
      title: titleText,
      message: messageText,
      startedAt: new Date().toISOString(),
      activity: this.state.activity,
    };

    const snapshot = this.getSnapshot();
    this.broadcast({ type: "announcement", ...snapshot });
    return snapshot;
  }

  clear(): AnnouncementSnapshot {
    const previousSnapshot = this.getSnapshot();
    this.state = emptySnapshot();
    this.broadcast({
      type: "clear",
      active: false,
      title: "",
      message: "",
      startedAt: null,
      votes: { agree: 0, disagree: 0, total: 0 },
      comments: [],
      users: {},
    });
    return previousSnapshot;
  }

  recordAction(input: {
    userId?: unknown;
    userName?: unknown;
    action?: unknown;
    comment?: unknown;
    ip?: string;
  }): AnnouncementSnapshot {
    const action = String(input.action || "").trim();
    if (!action) {
      throw new AnnouncementApplicationError("La acción no es válida.", 400);
    }
    this.ensureActive();

    const userId = this.getSafeUserId(input.userId, input.ip);
    this.recordActivity(userId, action, input.userName, input.comment);
    const snapshot = this.getSnapshot();
    this.broadcast({ type: "announcement", ...snapshot });
    return snapshot;
  }

  vote(input: {
    userId?: unknown;
    userName?: unknown;
    vote?: unknown;
    comment?: unknown;
    ip?: string;
  }): { snapshot: AnnouncementSnapshot; vote: "agree" | "disagree" } {
    const vote = input.vote === "agree" || input.vote === "disagree" ? input.vote : null;
    if (!vote) {
      throw new AnnouncementApplicationError("La respuesta no es válida.", 400);
    }
    this.ensureActive();

    const userId = this.getSafeUserId(input.userId, input.ip);
    const previousVote = this.state.users[userId];

    if (previousVote && previousVote !== vote) {
      this.state.votes[previousVote] = Math.max(0, this.state.votes[previousVote] - 1);
    }

    this.state.users[userId] = vote;
    this.state.votes[vote] += 1;
    this.state.votes.total = Object.keys(this.state.users).length;

    this.recordActivity(userId, vote, input.userName, input.comment);

    const comment = input.comment ? String(input.comment).trim().slice(0, 300) : "";
    if (vote === "disagree" && comment) {
      this.state.comments = [{
        userId,
        comment,
        createdAt: new Date().toISOString(),
      }, ...this.state.comments].slice(0, 8);
    }

    const snapshot = this.getSnapshot();
    this.broadcast({ type: "announcement", ...snapshot });
    return { snapshot, vote };
  }

  private ensureActive(): void {
    if (!this.state.active) {
      throw new AnnouncementApplicationError("No hay un aviso activo en este momento.", 409);
    }
  }

  private getSafeUserId(userId: unknown, ip?: string): string {
    return String(userId || ip || `guest-${Date.now()}`);
  }

  private recordActivity(
    userId: string,
    action: string,
    userName: unknown,
    comment: unknown,
  ): void {
    const safeUserName = String(userName || "").trim() || userId;
    this.state.activity = [{
      userId,
      action,
      userName: safeUserName,
      comment: comment ? String(comment).trim().slice(0, 300) : "",
      createdAt: new Date().toISOString(),
    }, ...this.state.activity].slice(0, 20);
  }

  private broadcast(event: AnnouncementEvent): void {
    for (const subscriber of this.subscribers) {
      subscriber(event);
    }
  }
}
