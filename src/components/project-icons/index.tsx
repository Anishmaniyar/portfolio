import type { Project } from "../../data/projects";
import AscendIcon from "./AscendIcon";
import CacheFlowIcon from "./CacheFlowIcon";
import CruorIcon from "./CruorIcon";
import CurbIcon from "./CurbIcon";
import LeyIcon from "./LeyIcon";
import SnapIcon from "./SnapIcon";
import ZoltIcon from "./ZoltIcon";

/*
 * Maps a project id to its icon. Kept as one entry point so the Work
 * section (and anywhere else) can render the right mark without knowing
 * the individual components.
 */
export function ProjectIcon({ id }: { id: Project["id"] }) {
  if (id === "zolt") return <ZoltIcon />;
  if (id === "ascend") return <AscendIcon />;
  if (id === "cruor") return <CruorIcon />;
  if (id === "snap") return <SnapIcon />;
  if (id === "ley") return <LeyIcon />;
  if (id === "curb") return <CurbIcon />;
  return <CacheFlowIcon />;
}
