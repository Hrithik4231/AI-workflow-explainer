import { useEffect, useMemo, useRef } from "react";
import { ReactFlow, ReactFlowProvider, Handle, Position, MarkerType, useReactFlow, useNodesInitialized } from "@xyflow/react";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import "@xyflow/react/dist/style.css";
import { FW, NODE_TEXT, LAYOUT, EDGE_HANDLES, EDGE_LABELS } from "../content";

const hidden = { opacity: 0, pointerEvents: "none" };
const H = ({ id, type, pos }) => <Handle id={id} type={type} position={pos} style={hidden} />;

function FlowNode({ data }) {
  const { friendly, tech, Icon, status, cfg, selected } = data;
  const look =
    status === "active"
      ? `bg-white ${cfg.border} text-slate-900 shadow-lg ring-4 ${cfg.ring}`
      : status === "done"
      ? "bg-white border-emerald-300 text-slate-700"
      : "bg-slate-50 border-slate-200 text-slate-400";
  const iconLook =
    status === "active" ? `${cfg.solid} text-white` : status === "done" ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400";
  return (
    <motion.div
      animate={{ scale: status === "active" ? 1.07 : 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`relative w-[150px] rounded-xl border-2 px-3 py-2.5 transition-colors ${look} ${
        selected ? "outline-2 outline-offset-2 outline-amber-400" : ""
      }`}
    >
      <H id="t" type="target" pos={Position.Top} />
      <H id="b" type="source" pos={Position.Bottom} />
      <H id="ls" type="source" pos={Position.Left} />
      <H id="lt" type="target" pos={Position.Left} />
      <H id="rs" type="source" pos={Position.Right} />
      <H id="rt" type="target" pos={Position.Right} />
      <H id="ts" type="source" pos={Position.Top} />
      <div className="flex items-center gap-2">
        <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${iconLook}`}>
          <Icon size={17} />
        </div>
        <div className="min-w-0">
          <div className="text-[13px] font-semibold leading-tight">{friendly}</div>
          <div className="mt-0.5 text-[10.5px] leading-tight opacity-70">{tech}</div>
        </div>
      </div>
      {status === "done" && (
        <CheckCircle2 className="absolute -right-2 -top-2 h-5 w-5 rounded-full bg-white text-emerald-500" />
      )}
    </motion.div>
  );
}

const nodeTypes = { flow: FlowNode };

function AutoFit({ containerRef }) {
  const { fitView } = useReactFlow();
  const ready = useNodesInitialized();

  useEffect(() => {
    const fit = () => fitView({ padding: 0.15, maxZoom: 1, duration: 0 });
    if (ready) fit();
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ready, fitView, containerRef]);

  return null;
}

export default function WorkflowCanvas({ fw, meta, events, count, selectedId, onSelect }) {
  const cfg = FW[fw];

  const { nodes, edges } = useMemo(() => {
    const visible = events.slice(0, count);
    const done = new Set(visible.map((e) => e.node));
    const active = visible.length ? visible[visible.length - 1].node : null;
    const taken = new Set();
    for (let i = 1; i < visible.length; i++) taken.add(`${visible[i - 1].node}->${visible[i].node}`);
    const activeEdge =
      visible.length > 1 ? `${visible[visible.length - 2].node}->${visible[visible.length - 1].node}` : null;

    const nodes = meta.nodes.map((n) => {
      const t = NODE_TEXT[fw][n.id];
      return {
        id: n.id,
        type: "flow",
        position: LAYOUT[fw][n.id],
        draggable: false,
        data: {
          friendly: t.friendly, tech: n.label, Icon: t.icon, cfg,
          status: n.id === active ? "active" : done.has(n.id) ? "done" : "pending",
          selected: n.id === selectedId,
        },
      };
    });

    const edges = meta.edges.map((e) => {
      const id = `${e.source}->${e.target}`;
      const [sh, th] = EDGE_HANDLES[id] || ["b", "t"];
      const isActive = id === activeEdge;
      const isTaken = taken.has(id);
      const color = isActive ? cfg.hex : isTaken ? "#22c55e" : "#cbd5e1";
      return {
        id, source: e.source, target: e.target, sourceHandle: sh, targetHandle: th,
        type: "smoothstep", animated: isActive,
        label: e.label ? EDGE_LABELS[e.label] || e.label : undefined,
        labelStyle: { fontSize: 11, fontWeight: 600, fill: isActive || isTaken ? "#334155" : "#94a3b8" },
        labelBgStyle: { fill: "#ffffff" }, labelBgPadding: [4, 2], labelBgBorderRadius: 4,
        style: { stroke: color, strokeWidth: isActive ? 3 : 2, strokeDasharray: e.conditional && !isTaken ? "6 4" : undefined },
        markerEnd: { type: MarkerType.ArrowClosed, color },
      };
    });
    return { nodes, edges };
  }, [fw, meta, events, count, selectedId, cfg]);
  const boxRef = useRef(null);
  return (
    <div ref={boxRef} className="h-[600px] w-full rounded-xl">
    <ReactFlowProvider>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        colorMode="light"
        minZoom={0.1}
        maxZoom={1}
        nodesDraggable={false}
        nodesConnectable={false}
        panOnDrag={false}
        zoomOnScroll={false}
        zoomOnDoubleClick={false}
        preventScrolling={false}
        onNodeClick={(_, node) => onSelect(node.id)}
      >
        <AutoFit containerRef={boxRef} />
      </ReactFlow>
    </ReactFlowProvider>
  </div>
  );
}
