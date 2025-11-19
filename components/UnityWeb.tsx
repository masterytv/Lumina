import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { CollectiveThought, UnityNode, UnityLink } from '../types';
import { UserPlus, Check } from 'lucide-react';

interface UnityWebProps {
  userReflection: string;
  relatedThoughts: CollectiveThought[];
  onConnect: (spiritId: string) => void;
  connectedIds: string[];
}

const UnityWeb: React.FC<UnityWebProps> = ({ userReflection, relatedThoughts, onConnect, connectedIds }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [selectedNode, setSelectedNode] = useState<UnityNode | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;

    d3.select(svgRef.current).selectAll("*").remove();

    const nodes: UnityNode[] = [
      { id: "user", group: 1, text: userReflection, r: 25, authorName: "You" },
      ...relatedThoughts.map(t => ({
        id: t.id,
        group: t.distance < 4 ? 2 : 3,
        text: t.text,
        authorName: t.authorName,
        authorArchetype: t.authorArchetype,
        r: t.distance < 4 ? 18 : 12
      }))
    ];

    const links: UnityLink[] = relatedThoughts.map(t => ({
      source: "user",
      target: t.id,
      value: 10 - t.distance 
    }));

    for (let i = 0; i < relatedThoughts.length - 1; i++) {
      if (Math.random() > 0.5) {
        links.push({
          source: relatedThoughts[i].id,
          target: relatedThoughts[i + 1].id,
          value: 1
        });
      }
    }

    const simulation = d3.forceSimulation(nodes)
      .force("link", d3.forceLink(links).id((d: any) => d.id).distance(120))
      .force("charge", d3.forceManyBody().strength(-400))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collide", d3.forceCollide().radius((d: any) => (d.r || 10) + 15));

    const svg = d3.select(svgRef.current);

    const link = svg.append("g")
      .attr("stroke", "#999")
      .attr("stroke-opacity", 0.2)
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke-width", d => Math.sqrt(d.value));

    const node = svg.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .attr("class", "cursor-pointer")
      .call(d3.drag<SVGGElement, UnityNode>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended))
      .on("click", (event, d) => {
        event.stopPropagation();
        if (d.id !== "user") {
           setSelectedNode(d);
        }
      });

    node.append("circle")
      .attr("r", d => d.r || 10)
      .attr("fill", d => {
        if (d.group === 1) return "#fbbf24"; 
        if (d.group === 2) return "#06b6d4"; 
        return "#4c1d95"; 
      })
      .attr("stroke", "#fff")
      .attr("stroke-width", 1.5)
      .attr("class", "hover:opacity-80 transition-opacity");

    // Initials on nodes
    node.append("text")
      .text(d => d.authorName ? d.authorName.substring(0,2).toUpperCase() : "")
      .attr("dy", 4)
      .attr("text-anchor", "middle")
      .attr("font-size", d => d.group === 1 ? "10px" : "8px")
      .attr("fill", d => d.group === 1 ? "#0f172a" : "#e2e8f0")
      .attr("font-weight", "bold")
      .style("pointer-events", "none");

    simulation.on("tick", () => {
      link
        .attr("x1", d => (d.source as UnityNode).x!)
        .attr("y1", d => (d.source as UnityNode).y!)
        .attr("x2", d => (d.target as UnityNode).x!)
        .attr("y2", d => (d.target as UnityNode).y!);

      node
        .attr("transform", d => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: any, d: UnityNode) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: UnityNode) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: any, d: UnityNode) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    svg.on("click", () => setSelectedNode(null));

    return () => {
      simulation.stop();
    };
  }, [userReflection, relatedThoughts]);

  return (
    <div className="w-full h-[400px] md:h-[500px] border border-slate-700 rounded-xl overflow-hidden bg-slate-900/50 backdrop-blur-sm relative">
       <div className="absolute top-4 left-4 pointer-events-none z-10">
          <h3 className="text-gold font-bold text-lg">The Collective Web</h3>
          <p className="text-xs text-slate-400">Click nodes to connect with spirits.</p>
       </div>
       
       <svg ref={svgRef} className="w-full h-full" />

       {/* Spirit Card Overlay */}
       {selectedNode && (
         <div className="absolute bottom-4 right-4 left-4 md:left-auto md:w-72 bg-slate-800/95 backdrop-blur-md border border-slate-600 p-4 rounded-xl shadow-2xl z-20 animate-fade-in">
            <div className="flex justify-between items-start mb-2">
               <div>
                 <h4 className="text-gold font-serif text-lg">{selectedNode.authorName}</h4>
                 <p className="text-xs text-nebula uppercase tracking-widest">{selectedNode.authorArchetype}</p>
               </div>
               <button onClick={() => setSelectedNode(null)} className="text-slate-400 hover:text-white">&times;</button>
            </div>
            
            <p className="text-sm text-slate-200 italic mb-4">"{selectedNode.text}"</p>
            
            <button 
              onClick={() => {
                onConnect(selectedNode.id);
                setSelectedNode(null);
              }}
              disabled={connectedIds.includes(selectedNode.id)}
              className={`w-full py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                connectedIds.includes(selectedNode.id) 
                  ? 'bg-green-500/20 text-green-400 border border-green-500/50 cursor-default' 
                  : 'bg-mystic text-void hover:bg-white'
              }`}
            >
              {connectedIds.includes(selectedNode.id) ? (
                <>Connected <Check className="w-4 h-4" /></>
              ) : (
                <>Connect Spirit <UserPlus className="w-4 h-4" /></>
              )}
            </button>
         </div>
       )}
    </div>
  );
};

export default UnityWeb;