import { useEffect, useState} from "react";
import { TextField, Button, Box, Card, CardContent, Typography, Stack, IconButton, Icon} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Cancel";

type Post = {
  id: number;
  content: string;
}

function App() {
  const [posts, setPosts] = useState<Post[]>([
    {id: 1, content: "First post" },
    {id: 2, content: "Hello World!"},
  ]);

  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");

  const handleSubmit = async () => {
    if (text.trim() === "") return;
    const newPost: Post = { id: Date.now(), content: text };
    try {
      await fetch("http://localhost:8000/posts",{
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPost),
      })
      setPosts((prev) => [...prev, newPost]);
      setText("");
    } catch (err) {
      console.error("Create post error:", err)
    }
  };

  const handleDelete = async (id: number) =>{
    try {
      await fetch(`http://localhost:8000/posts/${id}`, {
        method: "DELETE",
      });
      setPosts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error("Delete post error:", err)
    }
  }

  const handleUpdate = async (id: number) =>{
    try{
      await fetch(`http://localhost:8000/posts/${id}`,{
        method: "PUT",
        headers: { "Content-Type": "application/json"},
        body: JSON.stringify({id, content:editingText}),
      });
      setPosts((prev) =>
        prev.map((p) => (p.id===id? {...p, content: editingText }:p))
      );
      setEditingId(null);
    } catch (err) {
      console.error("Update post error:", err);
    }
  }

  useEffect(() => {
    fetch("http://localhost:8000/posts")
    .then((res=>res.json()))
    .then((data) => setPosts(data))
    .catch((e) => console.error("Fetch posts error:", e));
  }, [])

  return(
    <div className="app-container">
       <Typography 
        variant="h4"
        sx= {{mb: 3, fontWeight: "bold", textAlign: "center"}}
        >
          Simple Bulletin Board
        </Typography>

        {/* Post Form */}
       <Box 
       sx={{
        display: "flex", 
        gap: 2,
        mb: 4,
        p: 2,
        border: "1px solid #ddd",
        borderRadius: 2,
        boxShadow: 1,
        backgroundColor: "#fafafa",
        }}>
        <TextField
        fullWidth
        multiline
        rows={3}
        label="Write a new post..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.shiftKey) {
            e.preventDefault();
            handleSubmit();
          }
        }}
        />
        <Button variant="contained" sx={{alignSelf: "flex-end", px:3}} onClick={handleSubmit}>
          Post
          </Button>
       </Box>

       {/* Post List */}
       <Stack spacing={2}>
        {posts.map((p)=>(
          <Card 
          key={p.id} 
          variant="outlined"
          sx={{
            borderRadius: 2,
            boxShadow: 2,
            backgroundColor: "white",
          }}>
            <CardContent>
            {editingId === p.id ? (
              <Stack spacing={1}>
                <TextField
                fullWidth
                value={editingText}
                onChange={(e) => setEditingText(e.target.value)}
                />
                <Stack direction="row" spacing={1} justifyContent="flex-end">
                  <Button 
                    variant="contained"
                    size="small"
                    startIcon={<SaveIcon/>}
                    onClick={()=>handleUpdate(p.id)}
                  >
                    Save
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<CancelIcon/>}
                    onClick={()=>setEditingId(null)}
                  >
                    Cancel
                  </Button>                  
                </Stack>
              </Stack>
            ): (
              <Stack spacing={1} direction="row" alignItems="center" justifyContent="space-between">
                <Typography variant="body1" sx={{ fontSize: "1.1rem" }}>{p.content}</Typography>
                <Stack direction="row" spacing={1} justifyContent="flex-end">
                  <IconButton color="error" onClick={() => handleDelete(p.id)}>
                    <DeleteIcon/>
                  </IconButton>
                  <IconButton
                    color="primary"
                    onClick={()=>{
                      setEditingId(p.id);
                      setEditingText(p.content);
                    }}
                    >
                      <EditIcon/>
                    </IconButton>
                </Stack>
              </Stack>
            )}
            </CardContent>
          </Card>
        ))}

       </Stack>


    </div>
  );
}

export default App;