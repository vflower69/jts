// Queue consumer -> GitHub repository_dispatch. Hardened version.
// Each message is acknowledged or retried on its own, so one failure never loses the others.
export default {
  async queue(batch, env) {
    for (const msg of batch.messages) {
      const d = msg.body;
      // Only forward what our own HTTP worker produces.
      if (!d || d.event_type !== "jimothy_sighting" || typeof d.client_payload !== "object" || d.client_payload === null) {
        console.error("Dropping malformed message");
        msg.ack();
        continue;
      }
      try {
        const res = await fetch(`https://api.github.com/repos/${env.GH_OWNER}/${env.GH_REPO}/dispatches`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${env.GH_TOKEN}`,
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "jimothy-tracker-worker"
          },
          body: JSON.stringify({ event_type: d.event_type, client_payload: d.client_payload })
        });
        if (res.ok) {                 // GitHub answers 204 No Content
          msg.ack();
          continue;
        }
        console.error("GitHub error:", res.status);
        if (res.status === 401 || res.status === 403 || res.status === 404 || res.status === 422) {
          msg.retry({ delaySeconds: 300 });   // token/repo/payload problem: wait longer
        } else {
          msg.retry({ delaySeconds: 30 });
        }
      } catch (err) {
        console.error("Queue consumer exception:", err && err.message);
        msg.retry({ delaySeconds: 30 });
      }
    }
  }
};
