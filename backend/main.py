from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Post(BaseModel):
    id: int
    content: str

posts: List[Post] = []


@app.get("/posts")
def get_posts():
    return posts

@app.post("/posts")
def create_post(post: Post):
    posts.append(post)
    return {"message": "Post created!", "post":post}

@app.delete("/posts/{post_id}")
def delete_post(post_id: int):
    global posts
    posts = [p for p in posts if p.id != post_id]
    return {"message": "Post deleted"}

@app.put("/posts/{post_id}")
def update_post(post_id: int, post: Post):
    for p in posts:
        if p.id == post_id:
            p.content = post.content
            return {"message": "Post updated"}
    return {"error": "Post not found"}



