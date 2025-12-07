import { useEffect, useRef, useState } from "react";
import ForceGraph2D from "react-force-graph-2d";
import { getCities, getNodes } from "../api";

const CITY_COLORS = {
  Hyderabad: "#3b82f6",
  Bangalore: "#22c55e",
  Chennai: "#f59e0b",
};

export default function NetworkGraph({ onSelectNode }) {
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const containerRef = useRef(null);
  const fgRef = useRef(null);

  useEffect(() => {
    async function buildGraph() {
      const citiesRes = await getCities();
      const cities = citiesRes.data;

      let nodes = [];
      let links = [];
      let allCells = [];

      for (let city of cities) {
        const nodesRes = await getNodes(city);
        const cellNodes = nodesRes.data.map((c) => c.replace(".csv", ""));

        cellNodes.forEach((cell) => {
          nodes.push({
            id: cell,
            city,
          });
          allCells.push(cell);
        });
      }

      // ✅ LIGHT MESH (not full dense → keeps nodes inside canvas)
      for (let i = 0; i < allCells.length - 1; i++) {
        links.push({
          source: allCells[i],
          target: allCells[i + 1],
        });
      }

      setGraphData({ nodes, links });

      // ✅ Auto-fit once after build
      setTimeout(() => {
        if (fgRef.current) {
          fgRef.current.zoomToFit(600, 40);
        }
      }, 600);
    }

    buildGraph();
  }, []);

  // ✅ Pull nodes closer + stabilize layout
  useEffect(() => {
    if (!fgRef.current || !graphData.nodes.length) return;

    try {
      const charge = fgRef.current.d3Force("charge");
      if (charge) charge.strength(-60); // ✅ MUCH WEAKER repulsion

      const link = fgRef.current.d3Force("link");
      if (link) {
        link.distance(45);     // ✅ shorter links = closer nodes
        link.strength(0.12);   // ✅ tighter structure
      }

      fgRef.current.d3ReheatSimulation();
    } catch {}
  }, [graphData]);

  return (
    <div
      ref={containerRef}
      className="relative bg-white rounded-xl shadow-md p-3 w-full h-[70vh] overflow-hidden"
    >
      {containerRef.current && (
        <ForceGraph2D
          ref={fgRef}
          width={containerRef.current.clientWidth}
          height={containerRef.current.clientHeight}
          graphData={graphData}
          backgroundColor="#f8fafc"

          linkColor={() => "#cbd5f5"}
          linkDistance={45}
          linkStrength={0.12}
          d3VelocityDecay={0.6}
          warmupTicks={40}
          cooldownTicks={250}

          nodeCanvasObject={(node, ctx) => {
            const color = CITY_COLORS[node.city] || "#64748b";

            ctx.beginPath();
            ctx.arc(node.x, node.y, 7, 0, 2 * Math.PI);
            ctx.fillStyle = color;
            ctx.fill();

            ctx.font = "10px Sans-Serif";
            ctx.fillStyle = "#111827";
            ctx.fillText(node.id, node.x + 10, node.y + 3);
          }}

          onNodeClick={(node) => onSelectNode(node.city, node.id)}
        />
      )}

      {/* ✅ COLOR LEGEND (BOTTOM RIGHT) */}
      <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur shadow rounded-lg px-4 py-2 text-sm">
        <p className="font-semibold mb-1 text-gray-700">City Legend</p>
        {Object.entries(CITY_COLORS).map(([city, color]) => (
          <div key={city} className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: color }}
            />
            <span className="text-gray-700">{city}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
