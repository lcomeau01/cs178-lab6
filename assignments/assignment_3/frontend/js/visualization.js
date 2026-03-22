/**
 * Visualization module for rendering graph data with D3
 */
console.log("Visualization module loaded");

const Visualization = (function () {
  // Default options
  const defaultOptions = {
    showLabels: false,
    showRelationships: false,
    nodeSize: "small",
  };

  // Visualization state
  let svg = null;
  let graphData = null;
  let visualOptions = { ...defaultOptions };
  let simulation = null;
  let dimensions = { width: 0, height: 0 };
  let nodeSizes = {small: 5, medium: 8, large: 12}; 

  // Initialize visualization
  function init(containerSelector) {
    console.log("Visualization init called with", containerSelector);
    const container = document.querySelector(containerSelector);
    if (!container) {
      console.error("Container not found:", containerSelector);
      return;
    }

    // Create SVG element if it doesn't exist
    if (!svg) {
      svg = d3
        .select(container)
        .append("svg")
        .attr("width", "100%")
        .attr("height", "100%");

      // Add zoom behavior
      svg.call(
        d3
          .zoom()
          .scaleExtent([0.1, 10])
          .on("zoom", (event) => {
            const { transform } = event;
            svg.select("g").attr("transform", transform);
          })
      );
    }

    // Handle window resize
    window.addEventListener("resize", updateDimensions);
    updateDimensions();

    return svg;
  }

  // Update container dimensions
  function updateDimensions() {
    const container = document.querySelector("#visualization");
    if (container) {
      const rect = container.getBoundingClientRect();
      dimensions = { width: rect.width, height: rect.height };

      if (graphData) {
        render(graphData, visualOptions);
      }
    }
  }

  // Render graph visualization
  function render(data, options = {}) {
    console.log("Visualization render called");

    if (!svg || !data || !data.nodes || !data.links) {
      console.error("Cannot render: missing svg or data");
      return;
    }

    // Store original data
    graphData = data;
    visualOptions = { ...defaultOptions, ...options };

    // Clear previous visualization
    svg.selectAll("*").remove();

    // Stop any existing simulation
    if (simulation) {
      simulation.stop();
    }

    try {
      // Create SVG groups
      const g = svg.append("g");

      // Create force simulation
      simulation = d3
        .forceSimulation(data.nodes)
        .force(
          "link",
          d3
            .forceLink(data.links)
            .id((d) => d.id)
            .distance(100)
        )
        .force("charge", d3.forceManyBody().strength(-300))
        .force(
          "center",
          d3.forceCenter(dimensions.width / 2, dimensions.height / 2)
        );

      // Create links
      const link = g
        .append("g")
        .attr("class", "links")
        .selectAll("line")
        .data(data.links)
        .enter()
        .append("line")
        .attr("stroke", "#999")
        .attr("stroke-opacity", 0.6)
        .attr("stroke-width", 1);


      const linkLabel = g
        .append("g")
        .attr("class", "linkLabels")
        .selectAll("text")
        .data(data.links)
        .enter()
        .append("text")
        .text((d) => d.type)
        .attr("font-size", 8)
        .attr("text-anchor", "middle")
        .attr("dominant-baseline", "middle")
        .style("display", visualOptions.showRelationships ? "block" : "none");

      // Create nodes - all grey
      const node = g
        .append("g")
        .attr("class", "nodes")
        .selectAll("circle")
        .data(data.nodes)
        .enter()
        .append("circle")
        .attr("r", nodeSizes[visualOptions.nodeSize])
        .attr("fill", (d) => { 
          if (d["labels"][0] == "Movie") return "blue"; 
          else return "orange"; 
        }) // All nodes are grey
        .call(drag(simulation));

      const nodeLabel = g
            .append("g")
            .attr("class", "nodeLabels")
            .selectAll("text")
            .data(data.nodes)
            .enter()
            .append("text")
            .text((d) => { 
                  if (d["labels"][0] == "Movie") return d.properties.title; 
                  else return d.id; 
                })
            .attr("font-size", 8)
            .attr("dx", 5)
            .attr("dy", -nodeSizes[visualOptions.nodeSize])
            .style("display", visualOptions.showLabels ? "block" : "none");

      // Update positions on tick
      simulation.on("tick", () => {
        link
          .attr("x1", (d) => d.source.x || 0)
          .attr("y1", (d) => d.source.y || 0)
          .attr("x2", (d) => d.target.x || 0)
          .attr("y2", (d) => d.target.y || 0);
        linkLabel.attr("x", (d) => ((d.target.x + d.source.x) / 2)).attr("y", (d) => ((d.source.y + d.target.y) / 2))
        node.attr("cx", (d) => d.x || 0).attr("cy", (d) => d.y || 0);
        nodeLabel.attr("x", (d) => d.x || 0).attr("y", (d) => d.y || 0); 
      });

      // LEGEND 
      const legend = svg.append("g")
                .attr("class", "legend"); 
                
      legend.append("rect")
            .attr("x", dimensions.width - 200)
            .attr("y", dimensions.height - 250)
            .attr("width", 180)
            .attr("height", 200)
            .attr("fill", "hsla(0, 0%, 100%, 0.8)")
            .attr("stroke", "lightGrey")
            .attr("stroke-width", 3)
            .attr("rx", 3); 
      
      legend.append("text")
            .attr("x", dimensions.width - 200 + 20)
            .attr("y", dimensions.height - 250 + 30)
            .text("Legend")
            .attr("font-size", 18)
            .attr("color", "black")
            .attr("font-weight", "bold"); 

      legend.append("text")
            .attr("x", dimensions.width - 200 + 20)
            .attr("y", dimensions.height - 250 + 60)
            .text("Node Types")
            .attr("font-size", 15)
            .attr("font-weight", "bold"); 

      legend.append("rect")
            .attr("x", dimensions.width - 200 + 20)
            .attr("y", dimensions.height - 250 + 70)
            .attr("width", 12)
            .attr("height", 12)
            .attr("rx", 2)
            .attr("fill", "blue"); 

      legend.append("text")
            .attr("x", dimensions.width - 200 + 40)
            .attr("y", dimensions.height - 250 + 81)
            .text("Movie")
            .attr("font-size", 13); 

      
      legend.append("rect")
            .attr("x", dimensions.width - 200 + 20)
            .attr("y", dimensions.height - 250 + 90)
            .attr("width", 12)
            .attr("height", 12)
            .attr("rx", 2)
            .attr("fill", "orange"); 

      legend.append("text")
            .attr("x", dimensions.width - 200 + 40)
            .attr("y", dimensions.height - 250 + 101)
            .text("User")
            .attr("font-size", 13); 

      
      legend.append("text")
            .attr("x", dimensions.width - 200 + 20)
            .attr("y", dimensions.height - 250 + 140)
            .text("Relationship Types")
            .attr("font-size", 15)
            .attr("font-weight", "bold"); 

      legend.append("line")
            .attr("x1", dimensions.width - 200 + 20)
            .attr("x2", dimensions.width - 200 + 60)
            .attr("y1", dimensions.height - 250 + 160)
            .attr("y2", dimensions.height - 250 + 160)
            .attr("stroke", "black"); 

      legend.append("text")
            .attr("x", dimensions.width - 200 + 70)
            .attr("y", dimensions.height - 250 + 165)
            .text("Rating")
            .attr("font-size", 15); 
            
      

      console.log("Visualization rendered successfully");
    } catch (error) {
      console.error("Error rendering visualization:", error);
    }
  }

  // Drag handler for nodes
  function drag(simulation) {
    function dragstarted(event) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }

    return d3
      .drag()
      .on("start", dragstarted)
      .on("drag", dragged)
      .on("end", dragended);
  }

  // Clear visualization
  function clear() {
    if (svg) {
      svg.selectAll("*").remove();
    }

    if (simulation) {
      simulation.stop();
    }
  }

  // Return public API
  return {
    init,
    render,
    clear,
    updateDimensions,
  };
})();
