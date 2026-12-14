import ToolPage, { toolMetadata } from "../tool-page";
import { TOOLS } from "../../lib/tools";
const tool = TOOLS.find(t => t.slug === "heic-to-jpg");
export const metadata = toolMetadata(tool);
export default function Page() { return <ToolPage tool={tool} />; }
