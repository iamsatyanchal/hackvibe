export interface ArchitectureNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: { label: string };
}

export interface ArchitectureEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  type?: string;
}

export const demoArchitecture = {
  "nodes": []
  /*[
    {
      "id": "frontend",
      "type": "default",
      "position": { "x": 100, "y": 150 },
      "data": { "label": "React/Next.js Frontend" },
      "style": {
        "backgroundColor": "#4DA3FF",
        "padding": "15px",
        "borderRadius": "8px",
        "fontSize": "14px",
        "fontWeight": "600",
        "color": "white"
      }
    },
    {
      "id": "wallet-connect",
      "type": "default",
      "position": { "x": 100, "y": 300 },
      "data": { "label": "WalletConnect/MetaMask" },
      "style": {
        "backgroundColor": "#4DA3FF",
        "padding": "15px",
        "borderRadius": "8px",
        "fontSize": "14px",
        "fontWeight": "600",
        "color": "white"
      }
    },
    {
      "id": "dashboard",
      "type": "output",
      "position": { "x": 100, "y": 450 },
      "data": { "label": "User Dashboard" },
      "style": {
        "backgroundColor": "#4DA3FF",
        "padding": "15px",
        "borderRadius": "8px",
        "fontSize": "14px",
        "fontWeight": "600",
        "color": "white"
      }
    },
    {
      "id": "ai-service",
      "type": "default",
      "position": { "x": 350, "y": 225 },
      "data": { "label": "AI Credit Scoring Service" },
      "style": {
        "backgroundColor": "#6ECB63",
        "padding": "15px",
        "borderRadius": "8px",
        "fontSize": "14px",
        "fontWeight": "600",
        "color": "white"
      }
    },
    {
      "id": "chainlink-data-feeds",
      "type": "default",
      "position": { "x": 600, "y": 100 },
      "data": { "label": "Chainlink Data Feeds" },
      "style": {
        "backgroundColor": "#FFB347",
        "padding": "15px",
        "borderRadius": "8px",
        "fontSize": "14px",
        "fontWeight": "600",
        "color": "white"
      }
    },
    {
      "id": "chainlink-functions",
      "type": "default",
      "position": { "x": 600, "y": 225 },
      "data": { "label": "Chainlink Functions" },
      "style": {
        "backgroundColor": "#FFB347",
        "padding": "15px",
        "borderRadius": "8px",
        "fontSize": "14px",
        "fontWeight": "600",
        "color": "white"
      }
    },
    {
      "id": "blockchain-query",
      "type": "default",
      "position": { "x": 600, "y": 350 },
      "data": { "label": "Blockchain Transaction History" },
      "style": {
        "backgroundColor": "#A0A0A0",
        "padding": "15px",
        "borderRadius": "8px",
        "fontSize": "14px",
        "fontWeight": "600",
        "color": "white"
      }
    },
    {
      "id": "full-contact",
      "type": "default",
      "position": { "x": 850, "y": 100 },
      "data": { "label": "Full Contact API" },
      "style": {
        "backgroundColor": "#A0A0A0",
        "padding": "15px",
        "borderRadius": "8px",
        "fontSize": "14px",
        "fontWeight": "600",
        "color": "white"
      }
    },
    {
      "id": "financial-modeling",
      "type": "default",
      "position": { "x": 850, "y": 225 },
      "data": { "label": "Financial Modeling Prep" },
      "style": {
        "backgroundColor": "#A0A0A0",
        "padding": "15px",
        "borderRadius": "8px",
        "fontSize": "14px",
        "fontWeight": "600",
        "color": "white"
      }
    },
    {
      "id": "open-corporates",
      "type": "default",
      "position": { "x": 850, "y": 350 },
      "data": { "label": "OpenCorporates API" },
      "style": {
        "backgroundColor": "#A0A0A0",
        "padding": "15px",
        "borderRadius": "8px",
        "fontSize": "14px",
        "fontWeight": "600",
        "color": "white"
      }
    },
    {
      "id": "smart-contracts",
      "type": "default",
      "position": { "x": 1100, "y": 225 },
      "data": { "label": "Smart Contracts (Lending Protocol)" },
      "style": {
        "backgroundColor": "#C678DD",
        "padding": "15px",
        "borderRadius": "8px",
        "fontSize": "14px",
        "fontWeight": "600",
        "color": "white"
      }
    },
    {
      "id": "ipfs-storage",
      "type": "default",
      "position": { "x": 1350, "y": 100 },
      "data": { "label": "IPFS/Filecoin Storage" },
      "style": {
        "backgroundColor": "#C678DD",
        "padding": "15px",
        "borderRadius": "8px",
        "fontSize": "14px",
        "fontWeight": "600",
        "color": "white"
      }
    },
    {
      "id": "dao-governance",
      "type": "default",
      "position": { "x": 1350, "y": 350 },
      "data": { "label": "DAO Governance" },
      "style": {
        "backgroundColor": "#FF6FB5",
        "padding": "15px",
        "borderRadius": "8px",
        "fontSize": "14px",
        "fontWeight": "600",
        "color": "white"
      }
    }
  ]
  
  */,
  "edges": []
  /*[
    {
      "id": "e1",
      "source": "frontend",
      "target": "wallet-connect",
      "label": "connection",
      "markerEnd": { "type": "arrowclosed" },
      "style": { "stroke": "#4DA3FF" }
    },
    {
      "id": "e2",
      "source": "wallet-connect",
      "target": "dashboard",
      "label": "display",
      "markerEnd": { "type": "arrowclosed" },
      "style": { "stroke": "#4DA3FF" }
    },
    {
      "id": "e3",
      "source": "frontend",
      "target": "ai-service",
      "label": "user data",
      "markerEnd": { "type": "arrowclosed" },
      "style": { "stroke": "#4DA3FF" }
    },
    {
      "id": "e4",
      "source": "ai-service",
      "target": "chainlink-data-feeds",
      "label": "price data",
      "markerEnd": { "type": "arrowclosed" },
      "style": { "stroke": "#FFB347" }
    },
    {
      "id": "e5",
      "source": "ai-service",
      "target": "chainlink-functions",
      "label": "off-chain requests",
      "markerEnd": { "type": "arrowclosed" },
      "style": { "stroke": "#FFB347" }
    },
    {
      "id": "e6",
      "source": "ai-service",
      "target": "blockchain-query",
      "label": "tx history",
      "markerEnd": { "type": "arrowclosed" },
      "style": { "stroke": "#A0A0A0" }
    },
    {
      "id": "e7",
      "source": "chainlink-functions",
      "target": "full-contact",
      "label": "social data",
      "markerEnd": { "type": "arrowclosed" },
      "style": { "stroke": "#A0A0A0", "strokeDasharray": "4 2" }
    },
    {
      "id": "e8",
      "source": "chainlink-functions",
      "target": "financial-modeling",
      "label": "financial data",
      "markerEnd": { "type": "arrowclosed" },
      "style": { "stroke": "#A0A0A0", "strokeDasharray": "4 2" }
    },
    {
      "id": "e9",
      "source": "chainlink-functions",
      "target": "open-corporates",
      "label": "business data",
      "markerEnd": { "type": "arrowclosed" },
      "style": { "stroke": "#A0A0A0", "strokeDasharray": "4 2" }
    },
    {
      "id": "e10",
      "source": "ai-service",
      "target": "smart-contracts",
      "label": "credit score",
      "markerEnd": { "type": "arrowclosed" },
      "style": { "stroke": "#C678DD" }
    },
    {
      "id": "e11",
      "source": "smart-contracts",
      "target": "ipfs-storage",
      "label": "audit trail",
      "markerEnd": { "type": "arrowclosed" },
      "style": { "stroke": "#C678DD" }
    },
    {
      "id": "e12",
      "source": "smart-contracts",
      "target": "dao-governance",
      "label": "updates",
      "markerEnd": { "type": "arrowclosed" },
      "style": { "stroke": "#C678DD" }
    },
    {
      "id": "e13",
      "source": "smart-contracts",
      "target": "dashboard",
      "label": "loan offers",
      "markerEnd": { "type": "arrowclosed" },
      "style": { "stroke": "#C678DD", "strokeDasharray": "4 2" }
    }
  ]*/
};
