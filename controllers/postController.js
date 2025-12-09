import Post from "../models/postModel.js";
import Like from "../models/likeModel.js";
import mongoose from "mongoose";

export const createPost = async (req, res) => {
  try {
    const { description } = req.body;

    let imageData = null;
    if (req.file) {
      imageData = {
        url: req.file.path,
        public_id: req.file.filename,
      };
    }
    
    if (!description && !imageData) {
      return res.status(400).json({
        success: false,
        message: "Post cannot be empty",
      });
    }
    const post = await Post.create({
      description,
      image: imageData,
      user: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Post created successfully",
      post,
    });
  } catch (error) {
    console.error("Create post error:", error.message);
    return res.status(500).json({
      success: false, 
      message: "Something went wrong",
    });
  }
};

export const getAllPosts = async (req, res) => {
  try {
    const posts = await Post.find({}).populate("user", "username email");
    res.status(200).json(posts);
  } catch (error) {
    console.error("Create post error:", error.message);
    return res.status(500).json({
      success: false, 
      message: "Something went wrong",
    });
  }
};

export const getPost = async (req, res) => {
  const { id } = req.params;

  if (!id && !mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Post ID is required",
    });
  }
  try {
    const post = await Post.aggregate([
      {
        $match: { _id: new mongoose.Types.ObjectId(id) }
      },

      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "user",
          pipeline: [
            { $project: { username: 1, email: 1, avatar: 1 } }
          ]
        }
      },
      { $unwind: "$user" },

      {
        $lookup: {
          from: "comments",
          localField: "_id",
          foreignField: "post",
          as: "comments",
          pipeline: [
          
            {
              $lookup: {
                from: "users",
                localField: "user",
                foreignField: "_id",
                as: "user",
                pipeline: [
                  { $project: { username: 1, email: 1, avatar: 1 } }
                ]
              }
            },
            { $unwind: "$user" },
            { $sort: { createdAt: -1 } }
          ]
        }
      },

      {
        $lookup: {
          from: "likes",
          localField: "_id",
          foreignField: "post",
          as: "likes",
          pipeline: [
            {
              $lookup: {
                from: "users",
                localField: "user",
                foreignField: "_id",
                as: "user",
                pipeline: [
                  { $project: { username: 1, email: 1, avatar: 1 } }
                ]
              }
            },
            { $unwind: "$user" }
          ]
        }
      },
      {
        $addFields: {
          likeCount: { $size: "$likes" }
        }
      },
    ]);
    res.status(200).json(post);
  } catch (error) {
    console.error("Create post error:", error.message);
    return res.status(500).json({
      success: false, 
      message: "Something went wrong",
    });
  }
};

export const getPostsByDate = async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: "Date is required (YYYY-MM-DD)",
      });
    }

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return res.status(400).json({
        success: false,
        message: "Invalid date format. Use YYYY-MM-DD",
      });
    }

    const startDate = new Date(date);
    const endDate = new Date(date);
    endDate.setDate(endDate.getDate() + 1);

    if (isNaN(startDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid date provided",
      });
    }

    const posts = await Post.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lt: endDate }
        }
      },
      { $sort: { createdAt: -1 } },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "user",
          pipeline: [
            { $project: { username: 1, email: 1, avatar: 1 } }
          ]
        }
      },
      { $unwind: "$user" },
      {
        $lookup: {
          from: "likes",
          localField: "_id",
          foreignField: "post",
          as: "likes"
        }
      },
      {
        $addFields: {
          likeCount: { $size: "$likes" }
        }
      },
      {
        $project: {
          likes: 0 
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      date,
      count: posts.length,
      posts,
    });

  } catch (error) {
    console.error("Get posts by date error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};


export const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { description, image } = req.body;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized action" });
    }

    post.description = description ?? post.description;
    post.image = image ?? post.image;

    const updatedPost = await post.save();

    res.status(200).json({
      success: true,
      post: updatedPost,
    });
  } catch (error) {
    console.error("Create post error:", error.message);
    return res.status(500).json({
      success: false, 
      message: "Something went wrong",
    });
  }
};

export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized action" });
    }

    await post.deleteOne();

    res.status(200).json({
      success: true,
      message: "Post deleted successfully",
    });
  } catch (error) {
    console.error("Create post error:", error.message);
    return res.status(500).json({
      success: false, 
      message: "Something went wrong",
    });
  }
};


export const likePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user._id;

    const existing = await Like.findOne({ post: postId, user: userId });

    if (existing) {
      await existing.deleteOne();
      return res.json({ success: true, action: "unliked" });
    }

    await Like.create({ post: postId, user: userId });
    res.json({ success: true, action: "liked" });
  } catch (error) {
    console.error("Create post error:", error.message);
    return res.status(500).json({
      success: false, 
      message: "Something went wrong",
    });
  }
};
