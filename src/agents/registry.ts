import type { AgentAvailability, DoctorReport, ResourceGraph } from "../core/types.js";

export function listAgentAvailability(graph: ResourceGraph, report: DoctorReport): AgentAvailability[] {
  return graph.config.agents.map((agent) => {
    const health = report.agents.find((entry) => entry.id === agent.id);
    return {
      agent_id: agent.id,
      available: health?.status === "available" || health?.status === "degraded" || health?.status === "unknown",
      source: "doctor",
      summary: health?.summary ?? "No doctor result was recorded.",
      checked_at: health?.checkedAt ?? new Date().toISOString(),
      status: health?.status ?? "unknown",
    };
  });
}
