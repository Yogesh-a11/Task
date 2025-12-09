import { Router } from "express";
import { createPost, deletePost, getAllPosts, getPost, likePost, updatePost } from "../controllers/postController.js";
import upload from "../config/multer.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/create-post", protect, upload.single("file"), createPost);
router.get("/get-all-post", getAllPosts);
router.get("/get-post/:id", getPost);
router.put("/update-post/:id", updatePost);
router.delete("/delete-post/:id", deletePost);
router.post("/like-post/:id", protect, likePost);

export default router;
