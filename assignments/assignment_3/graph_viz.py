import kuzu

def process_graph_data(result): 
    nodes = {}; 
    links = []; 

    # movie record 
    while result.has_next(): 
        record = result.get_next()
        m = record[0]; 
        u = record[1]; 
        l = record[2]; 

        mID = f"Movie_{m['movieId']}"

        if mID not in nodes: 
            nodes[mID] = { 
                "id": mID, 
                "labels": ["Movie"], 
                "properties": {"title": m["title"], "year": m["year"]}
            }
    # user record 
        uID = f"User {u['userId']}"

        if uID not in nodes: 
            nodes[uID] = {
                "id": uID, 
                "labels": ["User"], 
                "properties": {}
            }
    # move-user link S
        links.append({
            "source": uID, 
            "target": mID, 
            "type": "Rating"
        })
    
    # Sample movie graph data with target output structure
    # sample_data = {
    #     "nodes": [
    #         {
    #             "id": "Movie_1",
    #             "labels": ["Movie"],
    #             "properties": {"title": "The Matrix", "year": 1999}
    #         },
    #         {
    #             "id": "Person_1",
    #             "labels": ["Person"],
    #             "properties": {"name": "Keanu Reeves"}
    #         },
    #         {
    #             "id": "Person_2",
    #             "labels": ["Person"],
    #             "properties": {"name": "Laurence Fishburne"}
    #         },
    #         {
    #             "id": "Person_3",
    #             "labels": ["Person"],
    #             "properties": {"name": "Carrie-Anne Moss"}
    #         },
    #         {
    #             "id": "Person_4",
    #             "labels": ["Person"],
    #             "properties": {"name": "Lana Wachowski", "role": "Director"}
    #         },
    #         {
    #             "id": "Genre_1",
    #             "labels": ["Genre"],
    #             "properties": {"name": "Sci-Fi"}
    #         }
    #     ],
    #     "links": [
    #         {
    #             "source": "Person_1",
    #             "target": "Movie_1",
    #             "type": "ACTED_IN"
    #         },
    #         {
    #             "source": "Person_2",
    #             "target": "Movie_1",
    #             "type": "ACTED_IN"
    #         },
    #         {
    #             "source": "Person_3",
    #             "target": "Movie_1",
    #             "type": "ACTED_IN"
    #         },
    #         {
    #             "source": "Person_4",
    #             "target": "Movie_1",
    #             "type": "DIRECTED"
    #         },
    #         {
    #             "source": "Movie_1",
    #             "target": "Genre_1",
    #             "type": "IN_GENRE"
    #         }
    #     ]
    # }
    
    return {"nodes": list(nodes.values()), "links": links}

def construct_query(year=None, operator='>', limit=100):
    yearClause = f""
    if (isinstance(year, int)): 
        yearClause = f"WHERE m.year {operator} {year}"
    query = f"MATCH (m:Movie)-[r]-(n) {yearClause} RETURN m, n, r LIMIT {limit}"
    return query