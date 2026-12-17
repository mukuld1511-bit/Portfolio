// Single source of truth for Mukul Dhankhar's AI / LLM Agentic & Project Studio
window.STUDIO_DATA = {
  profile: {
    name: "Mukul Dhankhar",
    handle: "MUKUL.STUDIO",
    role: "AI / ML & Agentic Systems Engineer",
    location: "Delhi / Panipat, India",
    email: "mukuld1511@gmail.com",
    phone: "+91 9599207082",
    education: "B.Tech CSE (AI/ML) · PIET (2024–2028)",
    patent: "Indian Patent No. 202511131985 — VR-Based Industrial Safety Training Simulator (Co-inventor)",
    paper: "ICCIMMR 2026 (Paper ID 589) — AR-RAG Integration for Educational Platforms",
  },
  stations: [
    {
      id: "overview",
      nodeName: null,
      code: "00",
      short: "Overview",
      title: "3D AI & Agentic Project Studio",
      category: "BLENDER 4.5 WORKSPACE",
      accent: "#22d3ee",
      cameraPos: [0.0, 5.8, 10.6],
      targetPos: [0.0, 1.1, -0.6],
      summary:
        "Interactive Blender 4.5 spatial workspace showcasing multi-agent LLM orchestration, RAG pipelines, deep reinforcement learning, and spatial XR builds.",
      metrics: ["6 Interactive 3D Stations", "35 Blender Keyframe Clips", "Real-Time Agent Trace"],
      stack: ["Blender 4.5", "Three.js glTF", "LLM Agents", "PyTorch", "FastAPI"],
      architecture: [
        "Blender 4.5 procedural scene authored via Python API (bpy) with PBR materials and seamless 240-frame loop animations.",
        "Live glTF 2.0 export pipeline bridging Blender MCP / CLI directly into interactive WebGL viewport controls.",
        "Station-linked telemetry conduits synchronize multi-agent orchestration traces with 3D spatial focus."
      ]
    },
    {
      id: "agent-core",
      nodeName: "Station_AgentCore",
      code: "01",
      short: "LLM Core",
      title: "Agentic LLM Orchestrator Core",
      category: "MULTI-AGENT ENGINE",
      accent: "#22d3ee",
      cameraPos: [2.4, 3.0, 2.3],
      targetPos: [0.0, 1.25, -1.35],
      summary:
        "Central multi-agent runtime coordinating Planner, Retriever, Tool Executor, and Evaluator nodes across RAG, SQL, and automated n8n workflows.",
      metrics: ["4 Orbiting Agent Roles", "End-to-End Tool Routing", "Production Pipelines"],
      stack: ["LangGraph / Agents", "n8n", "FastAPI", "FinBERT", "SQL RAG"],
      architecture: [
        "Planner decomposes incoming engineering or analytical queries into deterministic tool steps.",
        "Retriever queries local SQL / Vector stores (<100ms) or live NLP inference workers.",
        "Executor triggers FastAPI endpoints, n8n workflows, or simulation telemetry; Evaluator verifies latency & output quality."
      ]
    },
    {
      id: "estime",
      nodeName: "Station_ESTIME",
      code: "02",
      short: "ESTIME NLP",
      title: "Stock Market Sentiment Analysis (ESTIME)",
      category: "NLP / AGENTIC AUTOMATION",
      accent: "#10b981",
      cameraPos: [-2.4, 2.7, 4.9],
      targetPos: [-4.8, 1.2, 1.8],
      summary:
        "End-to-end financial NLP pipeline running FinBERT sentiment inference across 50+ equities with automated n8n scraping and subscriber alerts.",
      metrics: ["85%+ Sentiment Accuracy", "< 2s Inference Latency", "50+ Stocks & Subscribers"],
      stack: ["Python", "FinBERT", "n8n", "FastAPI", "React", "SQLite"],
      architecture: [
        "Scheduled n8n workflow scrapes daily financial news feeds and normalizes ticker headlines.",
        "FastAPI inference service executes FinBERT sentiment classification and stores scored signals in SQLite.",
        "React dashboard (Vercel) & automated Slack/email alerts deliver real-time market sentiment briefings."
      ]
    },
    {
      id: "drone",
      nodeName: "Station_Drone",
      code: "03",
      short: "DQN Drone",
      title: "Autonomous Drone Navigation (DRL)",
      category: "DEEP REINFORCEMENT LEARNING",
      accent: "#22d3ee",
      cameraPos: [-1.1, 3.0, -0.4],
      targetPos: [-3.3, 1.45, -3.8],
      summary:
        "Deep Q-Network (DQN) autonomous flight agent trained over 10,000+ episodes with shaped reward functions inside a real-time 60+ FPS 3D physics world.",
      metrics: ["95%+ Success by Ep 5000", "10,000+ Training Episodes", "60+ FPS 3D Telemetry"],
      stack: ["PyTorch", "DQN", "Three.js", "Plotly", "Azure", "React"],
      architecture: [
        "Shaped reward function balances obstacle avoidance, target heading convergence, and energy stability.",
        "Python DQN training & inference backend hosted on Azure streams waypoint states to the browser.",
        "Three.js & Plotly frontend visualizes live 3D flight trajectories and episode reward curves at 60+ FPS."
      ]
    },
    {
      id: "rag",
      nodeName: "Station_RAG",
      code: "04",
      short: "RAG + SQL",
      title: "Real Estate Agent RAG & AR-RAG",
      category: "RETRIEVAL AUGMENTED GENERATION",
      accent: "#f59e0b",
      cameraPos: [2.2, 3.1, -2.0],
      targetPos: [0.0, 1.3, -5.2],
      summary:
        "Zero-external-LLM local RAG architecture using pure SQL keyword retrieval and multi-factor scoring for property matching, plus published AR-RAG research (ICCIMMR 2026).",
      metrics: ["< 100ms Query Latency", "100+ Indexed Properties", "ICCIMMR 2026 Paper #589"],
      stack: ["SQL", "Local RAG", "Docker", "Python", "ROI Forecasting"],
      architecture: [
        "Deterministic SQL keyword indexing & multi-factor ranking (price, bedrooms, location, amenities) eliminates API cost.",
        "Investment analyzer computes ROI, cap rate, and appreciation projections for every matched property.",
        "Dockerized deployment paired with AR-RAG educational platform research (ICCIMMR 2026, Paper ID 589)."
      ]
    },
    {
      id: "mindbloom",
      nodeName: "Station_MindBloom",
      code: "05",
      short: "MindBloom + CV",
      title: "MindBloom Knowledge Graph & LabGuard CV",
      category: "KNOWLEDGE GRAPHS / VISION",
      accent: "#8b5cf6",
      cameraPos: [5.6, 3.0, -0.5],
      targetPos: [3.3, 1.35, -3.8],
      summary:
        "Dual cognitive & vision systems: MindBloom auto-builds NetworkX knowledge graphs with SM-2 spaced repetition, alongside LabGuard TensorFlow.js facial entry control.",
      metrics: ["3x Longer Retention", "Chrome MV3 Extension", "Real-Time Face Entry"],
      stack: ["spaCy NER", "NetworkX", "TensorFlow.js", "Manifest V3", "scikit-learn"],
      architecture: [
        "spaCy NER + TextRank extracts structured concept nodes into dynamic NetworkX knowledge graphs.",
        "Logistic regression predicts recall difficulty to tune SM-2 spaced repetition intervals (3x retention).",
        "LabGuard uses TensorFlow.js facial recognition for automated lab access logging and live attendance telemetry."
      ]
    },
    {
      id: "synthe",
      nodeName: "Station_SYNTHE",
      code: "06",
      short: "SYNTHÉ XR",
      title: "SYNTHÉ — AI / XR Creation Ecosystem",
      category: "SPATIAL COMPUTING / PATENT",
      accent: "#22d3ee",
      cameraPos: [2.4, 2.8, 4.9],
      targetPos: [4.8, 1.35, 1.8],
      summary:
        "Full-stack AI-powered XR platform with WebXR viewer, marketplace, and execution pipeline, backed by PIET AR/VR Studio Lab & Patent No. 202511131985.",
      metrics: ["10+ Reusable AR Modules", "Patent No. 202511131985", "Apple Vision Pro & WebXR"],
      stack: ["Next.js", "TypeScript", "WebXR", "Unity", "Gemini AI", "Firebase"],
      link: "https://synthe-nu.vercel.app",
      architecture: [
        "WebXR spatial viewer and AI learning hub integrated into a unified Next.js + Firebase platform.",
        "Built alongside 10+ reusable Unity mobile AR modules and 360° virtual tours at PIET AR/VR Studio Lab.",
        "Co-inventor on Indian Patent No. 202511131985 (VR-Based Industrial Safety Training Simulator)."
      ]
    }
  ],
  workflows: [
    {
      id: "rag-eval",
      label: "Query Real Estate RAG",
      stationId: "rag",
      prompt: "Find high-ROI 3BHK properties under budget with cap-rate forecast",
      steps: [
        { role: "PLANNER", detail: "Decomposed query into SQL multi-factor filters (3BHK, cap_rate > 6.5%, amenity_score)." },
        { role: "RETRIEVER", detail: "Executed local SQL keyword index scan across 100+ Dockerized property records in 42ms." },
        { role: "EXECUTOR", detail: "Ran ROI & 5-year appreciation model; ranked top 5 high-yield matches." },
        { role: "EVALUATOR", detail: "Verified zero external LLM hallucinations · total pipeline latency: 84ms (<100ms SLA)." }
      ]
    },
    {
      id: "finbert-n8n",
      label: "Run FinBERT + n8n Pipeline",
      stationId: "agent-core",
      targetStationId: "estime",
      prompt: "Trigger daily sentiment sweep across 50+ tracked equities & dispatch alerts",
      steps: [
        { role: "PLANNER", detail: "Scheduled n8n orchestrator batch across 50+ ticker news streams." },
        { role: "RETRIEVER", detail: "Ingested & deduplicated market headlines via FastAPI ingestion webhook." },
        { role: "EXECUTOR", detail: "Ran FinBERT transformer batch inference → persisted sentiment deltas to SQLite." },
        { role: "EVALUATOR", detail: "Confidence 87.4% (>85% threshold) · dispatched Slack/email digests to 50+ subscribers in 1.6s." }
      ]
    },
    {
      id: "dqn-nav",
      label: "Simulate DQN Drone Path",
      stationId: "drone",
      prompt: "Compute collision-free waypoint trajectory under wind disturbance",
      steps: [
        { role: "PLANNER", detail: "Loaded PyTorch DQN policy checkpoint (trained 10,000+ episodes, 95%+ success)." },
        { role: "RETRIEVER", detail: "Sampled 3D voxel obstacle map & LiDAR state vector from Azure simulation state." },
        { role: "EXECUTOR", detail: "Selected optimal Q-value thrust/bank actions along shaped reward gradient." },
        { role: "EVALUATOR", detail: "Waypoint reached with zero collisions · streamed 60+ FPS Three.js telemetry." }
      ]
    },
    {
      id: "mindbloom-kg",
      label: "Extract MindBloom Graph",
      stationId: "mindbloom",
      prompt: "Parse technical notes into Knowledge Graph & schedule SM-2 review",
      steps: [
        { role: "PLANNER", detail: "Initialized Chrome MV3 extraction worker + spaCy NER/TextRank pipeline." },
        { role: "RETRIEVER", detail: "Extracted 14 entity nodes & 22 semantic edges into NetworkX graph." },
        { role: "EXECUTOR", detail: "Scored recall difficulty via logistic regression & updated SM-2 intervals." },
        { role: "EVALUATOR", detail: "Graph integrity verified · projected 3x retention gain over baseline flashcards." }
      ]
    }
  ]
};
