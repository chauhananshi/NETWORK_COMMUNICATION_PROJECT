from flask import Flask, request, jsonify
from flask_cors import CORS
import heapq

app = Flask(__name__)
CORS(app)

# ---- PRIM'S ALGORITHM ----
def prim_mst(nodes, edges):
    graph = {i: [] for i in nodes}

    for e in edges:
        u = e["u"]
        v = e["v"]
        w = e["w"]
        graph[u].append((v, w))
        graph[v].append((u, w))

    start = nodes[0]  
    visited = set([start])
    edges_heap = []

    for v, w in graph[start]:
        heapq.heappush(edges_heap, (w, start, v))

    mst_edges = []
    total_cost = 0

    while edges_heap and len(visited) < len(nodes):
        w, u, v = heapq.heappop(edges_heap)
        if v not in visited:
            visited.add(v)
            mst_edges.append({"u": u, "v": v, "w": w})
            total_cost += w

            for to, weight in graph[v]:
                if to not in visited:
                    heapq.heappush(edges_heap, (weight, v, to))

    return mst_edges, total_cost


@app.route("/mst", methods=["POST"])
def mst():
    data = request.json
    nodes = data["nodes"]
    edges = data["edges"]

    result_edges, total_cost = prim_mst(nodes, edges)

    return jsonify({
        "mst": result_edges,
        "total_cost": total_cost
    })


if __name__ == "__main__":
    app.run(debug=True)
