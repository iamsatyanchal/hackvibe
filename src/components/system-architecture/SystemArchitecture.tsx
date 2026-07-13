import React, { useState, useCallback, useEffect } from 'react';
import ReactFlow, {
  Background,
  Controls,
  applyNodeChanges,
  applyEdgeChanges
} from 'reactflow';
import 'reactflow/dist/style.css';
import { demoArchitecture } from '@/data/demo-architecture';
import { toPng, toSvg } from 'html-to-image';
import jsPDF from 'jspdf';

interface SystemArchitectureProps {
  data: any;
  isVisible?: boolean;
}

const SystemArchitecture = ({ data, isVisible = true }: SystemArchitectureProps) => {
  // Check if data has nodes and edges before using it
  const flowData = {
    nodes: data?.nodes || demoArchitecture.nodes,
    edges: data?.edges || demoArchitecture.edges
  };

  const [nodes, setNodes] = useState(flowData.nodes);
  const [edges, setEdges] = useState(flowData.edges);
  const hasClickedFitView = React.useRef(false);

  // Update state when new data comes in
  useEffect(() => {
    if (data?.nodes) {
      setNodes(data.nodes);
      // Reset fit view flag when new data comes in
      hasClickedFitView.current = false;
    }
    if (data?.edges) {
      setEdges(data.edges);
    }
  }, [data]);

  /*useEffect(() => {
    if (isVisible && !hasClickedFitView.current) {
      const btn = document.querySelector<HTMLButtonElement>(".react-flow__controls-fitview");
      if (btn) {
        btn.click();
        hasClickedFitView.current = true;
      }
    }
  }, [isVisible]);*/

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );
  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const getPane = () => document.querySelector('.react-flow__pane');

  const saveAsPNG = async () => {
    const pane = getPane();
    if (pane) {
      const dataUrl = await toPng(pane);
      const link = document.createElement('a');
      link.download = 'diagram.png';
      link.href = dataUrl;
      link.click();
    }
  };

  const saveAsSVG = async () => {
    const pane = getPane();
    if (pane) {
      const dataUrl = await toSvg(pane);
      const link = document.createElement('a');
      link.download = 'diagram.svg';
      link.href = dataUrl;
      link.click();
    }
  };

  const saveAsPDF = async () => {
    const pane = getPane();
    if (pane) {
      const dataUrl = await toPng(pane);
      const pdf = new jsPDF('l', 'pt', 'a4');
      const imgProps = pdf.getImageProperties(dataUrl);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('diagram.pdf');
    }
  };

  return (
    <div
      style={{
        width: '-webkit-fill-available',
        height: '-webkit-fill-available',
        position: 'fixed',
        marginLeft: '-2rem',
        marginTop: '-1rem',
      }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
        proOptions={{ hideAttribution: true }}
      >
        <Background />
        <Controls>
          <button
            onClick={saveAsPNG}
            className="font-bold text-[0.5rem] text-[#000000] react-flow__controls-button"
            title="Save as PNG"
          >
            PNG
          </button>
          <button
            onClick={saveAsSVG}
            className="font-bold text-[0.5rem] text-[#000000] react-flow__controls-button"
            title="Save as SVG"
          >
            SVG
          </button>
          <button
            onClick={saveAsPDF}
            className="font-bold text-[0.5rem] text-[#000000] react-flow__controls-button"
            title="Save as PDF"
          >
            PDF
          </button>
        </Controls>
      </ReactFlow>
    </div>
  );
};

export default SystemArchitecture;
